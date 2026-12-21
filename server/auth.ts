import { count, eq, sql } from 'drizzle-orm'
import type { Profile } from 'passport-google-oauth20'
import type { StrategyOptions, VerifyCallback } from 'passport-google-oauth20'
import { Strategy as GoogleStrategy } from 'passport-google-oauth20'
import { db } from './db'
import { adminLogs, users, userRole } from './db/schema'

export type SessionUser = { id: string; email: string; displayName: string; avatarUrl: string | null; role: (typeof userRole.enumValues)[number] }

export async function upsertGoogleUser(profile: Profile): Promise<SessionUser> {
  const email = profile.emails?.find(item => item.verified !== false)?.value?.trim().toLocaleLowerCase('en-US')
  if (!email) throw new Error('Google account did not provide a verified email.')
  return db.transaction(async tx => {
    await tx.execute(sql`select pg_advisory_xact_lock(72104653)`)
    const [existing] = await tx.select().from(users).where(sql`lower(${users.email}) = ${email}`).limit(1)
    const bootstrapEmail = process.env.BOOTSTRAP_ADMIN_EMAIL?.trim().toLocaleLowerCase('en-US')
    if (existing) {
      const role = email === bootstrapEmail && existing.role === 'student' ? 'owner' : existing.role
      const [updated] = await tx.update(users).set({
        email,
        displayName: profile.displayName || existing.displayName,
        avatarUrl: profile.photos?.[0]?.value ?? existing.avatarUrl,
        role,
        updatedAt: new Date(),
      }).where(eq(users.id, existing.id)).returning()
      if (role !== existing.role) await tx.insert(adminLogs).values({ actorId: updated.id, action: 'bootstrap_owner', summary: 'Owner role assigned from the configured bootstrap email.' })
      return updated
    }
    const id = `google:${profile.id}`
    const [{ total }] = await tx.select({ total: count() }).from(users)
    const role = email === bootstrapEmail || (total === 0 && process.env.NODE_ENV !== 'production') ? 'owner' : 'student'
    const [created] = await tx.insert(users).values({ id, email, displayName: profile.displayName || email, avatarUrl: profile.photos?.[0]?.value ?? null, role }).returning()
    if (role === 'owner') await tx.insert(adminLogs).values({ actorId: id, action: 'first_owner_created', summary: 'Initial owner account created.' })
    return created
  })
}

export async function findSessionUser(id: string): Promise<SessionUser | null> {
  const [user] = await db.select({ id: users.id, email: users.email, displayName: users.displayName, avatarUrl: users.avatarUrl, role: users.role }).from(users).where(eq(users.id, id)).limit(1)
  return user ?? null
}

export function makeGoogleStrategy(verify: (profile: Profile) => Promise<SessionUser>) {
  const renderUrl = process.env.RENDER_EXTERNAL_URL?.replace(/\/$/, '')
  const options: StrategyOptions = {
    clientID: process.env.GOOGLE_CLIENT_ID ?? '',
    clientSecret: process.env.GOOGLE_CLIENT_SECRET ?? '',
    callbackURL: process.env.GOOGLE_CALLBACK_URL ?? (renderUrl ? `${renderUrl}/auth/google/callback` : 'http://localhost:5173/auth/google/callback'),
    scope: ['email', 'profile'],
  }
  return new GoogleStrategy(options, async (_accessToken: string, _refreshToken: string, profile: Profile, done: VerifyCallback) => {
    try { done(null, await verify(profile)) } catch (error) { done(error as Error) }
  })
}
