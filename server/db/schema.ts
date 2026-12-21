import { sql } from 'drizzle-orm'
import { index, integer, jsonb, pgEnum, pgTable, text, timestamp, uniqueIndex } from 'drizzle-orm/pg-core'

export const userRole = pgEnum('user_role', ['owner', 'admin', 'content_editor', 'reviewer', 'support', 'student'])
export const contentKind = pgEnum('content_kind', ['lesson', 'quiz', 'project', 'blueprint_node', 'troubleshooting', 'module', 'tag'])
export const contentStatus = pgEnum('content_status', ['draft', 'review', 'published', 'archived'])

export const users = pgTable('users', {
  id: text('id').primaryKey(),
  email: text('email').notNull(),
  displayName: text('display_name').notNull(),
  avatarUrl: text('avatar_url'),
  role: userRole('role').notNull().default('student'),
  createdAt: timestamp('created_at', { withTimezone: true }).notNull().defaultNow(),
  updatedAt: timestamp('updated_at', { withTimezone: true }).notNull().defaultNow(),
}, table => [uniqueIndex('users_email_unique').on(sql`lower(${table.email})`)])

export const userStates = pgTable('user_states', {
  userId: text('user_id').primaryKey().references(() => users.id, { onDelete: 'cascade' }),
  schemaVersion: integer('schema_version').notNull().default(2),
  revision: integer('revision').notNull().default(1),
  payload: jsonb('payload').$type<StoredProgress>().notNull(),
  updatedAt: timestamp('updated_at', { withTimezone: true }).notNull().defaultNow(),
})

export const learningContent = pgTable('learning_content', {
  id: text('id').primaryKey(),
  slug: text('slug').notNull(),
  kind: contentKind('kind').notNull(),
  status: contentStatus('status').notNull().default('draft'),
  version: integer('version').notNull().default(1),
  payload: jsonb('payload').$type<Record<string, unknown>>().notNull(),
  publishedPayload: jsonb('published_payload').$type<Record<string, unknown> | null>(),
  publishedVersion: integer('published_version'),
  changeSummary: text('change_summary'),
  createdBy: text('created_by').notNull().references(() => users.id),
  updatedBy: text('updated_by').notNull().references(() => users.id),
  createdAt: timestamp('created_at', { withTimezone: true }).notNull().defaultNow(),
  updatedAt: timestamp('updated_at', { withTimezone: true }).notNull().defaultNow(),
  publishedAt: timestamp('published_at', { withTimezone: true }),
}, table => [uniqueIndex('learning_content_slug_kind_unique').on(table.kind, table.slug), index('learning_content_status_kind_idx').on(table.status, table.kind)])

export const contentVersions = pgTable('content_versions', {
  id: text('id').primaryKey().default(sql`gen_random_uuid()::text`),
  contentId: text('content_id').notNull().references(() => learningContent.id),
  version: integer('version').notNull(),
  status: contentStatus('status').notNull(),
  payload: jsonb('payload').$type<Record<string, unknown>>().notNull(),
  updatedBy: text('updated_by').notNull().references(() => users.id),
  changeSummary: text('change_summary'),
  createdAt: timestamp('created_at', { withTimezone: true }).notNull().defaultNow(),
}, table => [index('content_versions_content_version_idx').on(table.contentId, table.version)])

export const adminLogs = pgTable('admin_logs', {
  id: text('id').primaryKey().default(sql`gen_random_uuid()::text`),
  actorId: text('actor_id').notNull().references(() => users.id),
  action: text('action').notNull(),
  contentId: text('content_id'),
  previousState: text('previous_state'),
  newState: text('new_state'),
  summary: text('summary').notNull(),
  createdAt: timestamp('created_at', { withTimezone: true }).notNull().defaultNow(),
}, table => [index('admin_logs_created_at_idx').on(table.createdAt)])

export type StoredProgress = {
  status: Record<string, 'not_started' | 'in_progress' | 'completed' | 'needs_review'>
  projects: Record<string, boolean[]>
  checkpoints: Record<string, boolean[]>
  evidence: Record<string, Record<string, { note: string; testResult: string; completedAt: string }>>
  notes: Record<string, string>
  noteUpdatedAt: Record<string, string>
  activities: Array<{ id: string; title: string; time: string }>
  quizBest: number
  focusSeconds: number
  workDays: Record<string, number>
  onboarding?: { level: 'new' | 'some' | 'experienced'; usedBlueprint: boolean; goal: 'blueprint' | 'horror' | 'level-design' | 'ui' | 'ai' | 'optimization'; weeklyHours: 2 | 5 | 8; program: 'core' | 'horror'; createdAt: string } | null
  onboardingDismissed?: boolean
}
