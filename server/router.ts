import { count, desc, eq, sql } from 'drizzle-orm'
import { initTRPC, TRPCError } from '@trpc/server'
import { z } from 'zod'
import type { SessionUser } from './auth'
import { db } from './db'
import { adminLogs, contentVersions, learningContent, userStates, users, type StoredProgress } from './db/schema'
import { emptyProgress, mergeProgress } from './merge-state'

export type ApiContext = { user: SessionUser | null }
const t = initTRPC.context<ApiContext>().create()
const protectedProcedure = t.procedure.use(({ ctx, next }) => {
  if (!ctx.user) throw new TRPCError({ code: 'UNAUTHORIZED', message: 'Giriş yapman gerekiyor.' })
  return next({ ctx: { ...ctx, user: ctx.user } })
})
const requireRole = (...roles: SessionUser['role'][]) => protectedProcedure.use(({ ctx, next }) => {
  if (!roles.includes(ctx.user.role)) throw new TRPCError({ code: 'FORBIDDEN', message: 'Bu işlem için yetkin yok.' })
  return next({ ctx })
})

const statusSchema = z.record(z.string(), z.enum(['not_started', 'in_progress', 'completed', 'needs_review']))
const booleanLists = z.record(z.string(), z.array(z.boolean()).max(500))
const progressSchema = z.object({
  status: statusSchema.default({}),
  projects: booleanLists.default({}),
  checkpoints: booleanLists.default({}),
  evidence: z.record(z.string(), z.record(z.string(), z.object({ note: z.string().max(20_000), testResult: z.string().max(100), completedAt: z.string().max(100) }).strip())).default({}),
  notes: z.record(z.string(), z.string().max(20_000)).default({}),
  noteUpdatedAt: z.record(z.string(), z.string().max(100)).default({}),
  activities: z.array(z.object({ id: z.string().max(128), title: z.string().max(300), time: z.string().max(100) }).strip()).max(500).default([]),
  quizBest: z.number().int().min(0).max(100).default(0),
  focusSeconds: z.number().int().min(0).max(500_000_000).default(0),
  workDays: z.record(z.string().max(10), z.number().int().min(0).max(500_000_000)).default({}),
  onboarding: z.object({ level: z.enum(['new', 'some', 'experienced']), usedBlueprint: z.boolean(), goal: z.enum(['blueprint', 'horror', 'level-design', 'ui', 'ai', 'optimization']), weeklyHours: z.union([z.literal(2), z.literal(5), z.literal(8)]), program: z.enum(['core', 'horror']), createdAt: z.string().datetime() }).nullable().optional(),
  onboardingDismissed: z.boolean().optional(),
}).strip()
const contentKindSchema = z.enum(['lesson', 'quiz', 'project', 'blueprint_node', 'troubleshooting', 'module', 'tag'])
const payloadSchema = z.record(z.string(), z.unknown()).refine(value => JSON.stringify(value).length < 500_000, 'İçerik 500 KB sınırını aşamaz.')

export type ContentValidationResult = { valid: boolean; errors: string[]; warnings: string[] }
type ContentPublication = Pick<typeof learningContent.$inferSelect, 'status' | 'payload' | 'version' | 'publishedPayload' | 'publishedVersion' | 'publishedAt' | 'updatedAt'>
export function getPublishedSnapshot(row: ContentPublication) {
  if (row.status === 'published') return { payload: row.payload, version: row.version, updatedAt: row.publishedAt ?? row.updatedAt }
  if (row.publishedPayload) return { payload: row.publishedPayload, version: row.publishedVersion ?? row.version, updatedAt: row.publishedAt ?? row.updatedAt }
  return null
}
export function studentVisiblePayload(kind: string, payload: Record<string, unknown>) {
  if (kind !== 'quiz') return payload
  const visible = { ...payload }
  delete visible.correct
  delete visible.correctAnswer
  delete visible.answerIndex
  return visible
}

export function validateContent(kind: string, payload: Record<string, unknown>): ContentValidationResult {
  const errors: string[] = []
  const warnings: string[] = []
  const str = (key: string) => typeof payload[key] === 'string' ? (payload[key] as string).trim() : ''
  const list = (key: string) => Array.isArray(payload[key]) ? (payload[key] as unknown[]).filter(item => typeof item === 'string' && item.trim()) : []
  if (!str('title')) errors.push('Başlık eksik')
  if (kind === 'lesson') {
    if (!str('objective')) errors.push('Öğrenme hedefi eksik')
    if (!str('explanation')) errors.push('Açıklama eksik')
    if (str('explanation').length < 120) errors.push('Açıklama en az 120 karakter olmalı')
    if (list('steps').length < 3) errors.push('En az üç uygulama adımı gerekli')
    if (!str('artifact')) errors.push('Üretilecek asset veya Blueprint eksik')
    if (list('testSteps').length < 3) errors.push('En az üç test adımı gerekli')
    if (!list('prerequisites').length) errors.push('Ön koşullar eksik')
    if (!str('deliverable') || !list('criteria').length) errors.push('Teslim kriteri eksik')
    const resources = list('sources') as string[]
    if (!resources.length) errors.push('Kaynak bağlantısı yok')
    for (const resource of resources) {
      try { const url = new URL(resource); if (url.protocol !== 'https:' && url.protocol !== 'http:') errors.push('Geçersiz URL') } catch { errors.push('Geçersiz URL') }
    }
    const normalized = (list('steps') as string[]).map(item => item.trim().toLocaleLowerCase('tr'))
    if (new Set(normalized).size !== normalized.length) errors.push('Aynı adımın tekrar edilmesi')
    if (resources.length < 2) warnings.push('Kaynak sayısı az')
    if (typeof payload.durationMinutes !== 'number' || payload.durationMinutes <= 0) warnings.push('Ders süresi girilmemiş')
    if (!list('tools').length) warnings.push('Araç listesi boş')
    if (!list('commonMistakes').length) warnings.push('Yaygın hata bölümü boş')
  } else if (kind === 'quiz') {
    if (!str('question')) errors.push('Soru metni eksik')
    if (list('answers').length < 2) errors.push('En az iki cevap seçeneği gerekli')
    const correct = payload.correctAnswer ?? payload.correct
    if (!Number.isInteger(correct) || Number(correct) < 0 || Number(correct) >= list('answers').length) errors.push('Doğru cevap geçersiz')
  } else if (kind === 'project') {
    if (!list('tasks').length) errors.push('Proje görevi eksik')
  } else if (kind === 'troubleshooting') {
    if (!str('symptom') || !list('steps').length) errors.push('Belirti ve çözüm adımları gerekli')
  }
  return { valid: errors.length === 0, errors, warnings }
}

const writeAdminLog = (actorId: string, action: string, contentId: string, previousState: string | null, newState: string | null, summary: string) =>
  db.insert(adminLogs).values({ actorId, action, contentId, previousState, newState, summary })

export const appRouter = t.router({
  session: t.router({ me: protectedProcedure.query(({ ctx }) => ctx.user) }),
  progress: t.router({
    read: protectedProcedure.query(async ({ ctx }) => {
      const [row] = await db.select().from(userStates).where(eq(userStates.userId, ctx.user.id)).limit(1)
      return row?.payload ?? emptyProgress()
    }),
    sync: protectedProcedure.input(z.object({ schemaVersion: z.literal(2), payload: progressSchema }).refine(input => JSON.stringify(input).length <= 1_000_000, 'Senkron verisi 1 MB sınırını aşamaz.')).mutation(async ({ ctx, input }) => {
      const payload = input.payload as StoredProgress
      const merged = await db.transaction(async tx => {
        await tx.execute(sql`select pg_advisory_xact_lock(hashtext(${ctx.user.id}))`)
        const [current] = await tx.select().from(userStates).where(eq(userStates.userId, ctx.user.id)).limit(1)
        const next = mergeProgress(current?.payload ?? null, payload)
        await tx.insert(userStates).values({ userId: ctx.user.id, schemaVersion: 2, payload: next }).onConflictDoUpdate({
          target: userStates.userId,
          set: { schemaVersion: 2, payload: next, revision: sql`${userStates.revision} + 1`, updatedAt: new Date() },
        })
        return next
      })
      return { payload: merged, syncedAt: new Date().toISOString() }
    }),
  }),
  content: t.router({
    published: t.procedure.input(z.object({ kind: contentKindSchema.optional() }).default({})).query(async ({ input }) => {
      const liveSnapshot = sql`(${learningContent.status} = 'published' or ${learningContent.publishedPayload} is not null)`
      const rows = await db.select().from(learningContent).where(input.kind
        ? sql`${liveSnapshot} and ${learningContent.kind} = ${input.kind}`
        : liveSnapshot).orderBy(learningContent.kind, learningContent.slug)
      return rows.flatMap(row => {
        const snapshot = getPublishedSnapshot(row)
        return snapshot ? [{ id: row.id, kind: row.kind, slug: row.slug, ...snapshot, payload: studentVisiblePayload(row.kind, snapshot.payload) }] : []
      })
    }),
    drafts: requireRole('owner', 'admin', 'content_editor', 'reviewer').input(z.object({ kind: contentKindSchema.optional() }).default({})).query(async ({ input }) => {
      return db.select().from(learningContent).where(input.kind ? eq(learningContent.kind, input.kind) : sql`true`).orderBy(desc(learningContent.updatedAt))
    }),
    validate: requireRole('owner', 'admin', 'content_editor', 'reviewer').input(z.object({ id: z.string().min(1).max(128) })).query(async ({ input }) => {
      const [current] = await db.select().from(learningContent).where(eq(learningContent.id, input.id)).limit(1)
      if (!current) throw new TRPCError({ code: 'NOT_FOUND', message: 'İçerik bulunamadı.' })
      return validateContent(current.kind, current.payload)
    }),
    saveDraft: requireRole('owner', 'admin', 'content_editor').input(z.object({ id: z.string().min(1).max(128), slug: z.string().min(1).max(200), kind: contentKindSchema, payload: payloadSchema, changeSummary: z.string().max(1000).default('') })).mutation(async ({ ctx, input }) => {
      const [current] = await db.select().from(learningContent).where(eq(learningContent.id, input.id)).limit(1)
      if (current) {
        await db.insert(contentVersions).values({ contentId: current.id, version: current.version, status: current.status, payload: current.payload, updatedBy: current.updatedBy, changeSummary: current.changeSummary })
        const [updated] = await db.update(learningContent).set({ slug: input.slug, kind: input.kind, payload: input.payload, version: current.version + 1, status: 'draft', publishedPayload: current.status === 'published' ? current.payload : current.publishedPayload, publishedVersion: current.status === 'published' ? current.version : current.publishedVersion, updatedBy: ctx.user.id, changeSummary: input.changeSummary, updatedAt: new Date() }).where(eq(learningContent.id, input.id)).returning()
        await writeAdminLog(ctx.user.id, 'content_updated', input.id, current.status, 'draft', input.changeSummary || 'Content draft updated.')
        return updated
      }
      const [created] = await db.insert(learningContent).values({ id: input.id, slug: input.slug, kind: input.kind, payload: input.payload, createdBy: ctx.user.id, updatedBy: ctx.user.id, changeSummary: input.changeSummary }).returning()
      await writeAdminLog(ctx.user.id, 'content_created', input.id, null, 'draft', input.changeSummary || 'Content draft created.')
      return created
    }),
    publish: requireRole('owner', 'admin', 'reviewer').input(z.object({ id: z.string().min(1).max(128), allowWarnings: z.boolean().default(false) })).mutation(async ({ ctx, input }) => {
      const [current] = await db.select().from(learningContent).where(eq(learningContent.id, input.id)).limit(1)
      if (!current) throw new TRPCError({ code: 'NOT_FOUND', message: 'İçerik bulunamadı.' })
      const validation = validateContent(current.kind, current.payload)
      if (!validation.valid) throw new TRPCError({ code: 'BAD_REQUEST', message: validation.errors.join(' · ') })
      if (validation.warnings.length && !input.allowWarnings) throw new TRPCError({ code: 'PRECONDITION_FAILED', message: validation.warnings.join(' · ') })
      const [published] = await db.update(learningContent).set({ status: 'published', publishedPayload: current.payload, publishedVersion: current.version, publishedAt: new Date(), updatedAt: new Date(), updatedBy: ctx.user.id }).where(eq(learningContent.id, current.id)).returning()
      await writeAdminLog(ctx.user.id, 'content_published', current.id, current.status, 'published', validation.warnings.length ? `Published with warnings: ${validation.warnings.join('; ')}` : 'Content published.')
      return { content: published, validation }
    }),
    history: requireRole('owner', 'admin', 'content_editor', 'reviewer').input(z.object({ id: z.string().min(1).max(128) })).query(async ({ input }) => db.select().from(contentVersions).where(eq(contentVersions.contentId, input.id)).orderBy(desc(contentVersions.version))),
  }),
  quiz: t.router({
    grade: t.procedure.input(z.object({ questionId: z.string().min(1).max(128), answerIndex: z.number().int().min(0).max(100) })).mutation(async ({ input }) => {
      const [row] = await db.select().from(learningContent).where(eq(learningContent.id, input.questionId)).limit(1)
      if (!row || row.kind !== 'quiz') throw new TRPCError({ code: 'NOT_FOUND', message: 'Quiz sorusu bulunamadı.' })
      const snapshot = getPublishedSnapshot(row)
      if (!snapshot) throw new TRPCError({ code: 'NOT_FOUND', message: 'Quiz sorusu yayımlanmamış.' })
      const correctIndex = snapshot.payload.correctAnswer ?? snapshot.payload.correct
      if (!Number.isInteger(correctIndex)) throw new TRPCError({ code: 'INTERNAL_SERVER_ERROR', message: 'Quiz cevap anahtarı geçersiz.' })
      return {
        isCorrect: input.answerIndex === correctIndex,
        correctIndex: Number(correctIndex),
        explanation: typeof snapshot.payload.explanation === 'string' ? snapshot.payload.explanation : '',
      }
    }),
  }),
  admin: t.router({
    summary: requireRole('owner', 'admin').query(async () => {
      const [total] = await db.select({ value: count() }).from(learningContent)
      const [published] = await db.select({ value: count() }).from(learningContent).where(sql`${learningContent.status} = 'published' or ${learningContent.publishedPayload} is not null`)
      const [usersTotal] = await db.select({ value: count() }).from(users)
      return { totalContent: total.value, publishedContent: published.value, draftContent: total.value - published.value, users: usersTotal.value }
    }),
    logs: requireRole('owner', 'admin').query(async () => db.select().from(adminLogs).orderBy(desc(adminLogs.createdAt)).limit(100)),
  }),
})

export type AppRouter = typeof appRouter
