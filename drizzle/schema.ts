import { int, mysqlEnum, mysqlTable, text, timestamp, uniqueIndex, varchar } from "drizzle-orm/mysql-core";

/**
 * Core user table backing auth flow.
 * Extend this file with additional tables as your product grows.
 * Columns use camelCase to match both database fields and generated types.
 */
export const users = mysqlTable("users", {
  /**
   * Surrogate primary key. Auto-incremented numeric value managed by the database.
   * Use this for relations between tables.
   */
  id: int("id").autoincrement().primaryKey(),
  /** Manus OAuth identifier (openId) returned from the OAuth callback. Unique per user. */
  openId: varchar("openId", { length: 64 }).notNull().unique(),
  name: text("name"),
  email: varchar("email", { length: 320 }),
  loginMethod: varchar("loginMethod", { length: 64 }),
  /** Current Manus team role, separate from this site's role. */
  teamRole: varchar("teamRole", { length: 64 }),
  role: mysqlEnum("role", ["user", "admin"]).default("user").notNull(),
  createdAt: timestamp("createdAt").defaultNow().notNull(),
  updatedAt: timestamp("updatedAt").defaultNow().onUpdateNow().notNull(),
  lastSignedIn: timestamp("lastSignedIn").defaultNow().notNull(),
});

export type User = typeof users.$inferSelect;
export type InsertUser = typeof users.$inferInsert;

/**
 * Server-backed lesson progress. The browser localStorage record remains the
 * offline-first fallback; this table becomes the shared source when a learner
 * is authenticated.
 */
export const learnerLessonProgress = mysqlTable("learner_lesson_progress", {
  id: int("id").autoincrement().primaryKey(),
  userId: int("userId").notNull().references(() => users.id, { onDelete: "cascade" }),
  lessonId: varchar("lessonId", { length: 128 }).notNull(),
  progress: int("progress").default(0).notNull(),
  completedAt: timestamp("completedAt"),
  createdAt: timestamp("createdAt").defaultNow().notNull(),
  updatedAt: timestamp("updatedAt").defaultNow().onUpdateNow().notNull(),
}, (table) => ({
  userLessonUnique: uniqueIndex("learner_lesson_progress_user_lesson_idx").on(table.userId, table.lessonId),
}));

export type LearnerLessonProgress = typeof learnerLessonProgress.$inferSelect;
export type InsertLearnerLessonProgress = typeof learnerLessonProgress.$inferInsert;

/** Small, versionable account state records for local-first learner tools. */
export const learnerState = mysqlTable("learner_state", {
  id: int("id").autoincrement().primaryKey(),
  userId: int("userId").notNull().references(() => users.id, { onDelete: "cascade" }),
  stateKey: varchar("stateKey", { length: 64 }).notNull(),
  payload: text("payload").notNull(),
  createdAt: timestamp("createdAt").defaultNow().notNull(),
  updatedAt: timestamp("updatedAt").defaultNow().onUpdateNow().notNull(),
}, (table) => ({
  userStateUnique: uniqueIndex("learner_state_user_key_idx").on(table.userId, table.stateKey),
}));

export type LearnerState = typeof learnerState.$inferSelect;

/** Shared, versionable content managed by authenticated site administrators. */
export const adminContent = mysqlTable("admin_content", {
  id: int("id").autoincrement().primaryKey(),
  contentKey: varchar("contentKey", { length: 128 }).notNull().unique(),
  payload: text("payload").notNull(),
  updatedBy: int("updatedBy").notNull().references(() => users.id, { onDelete: "cascade" }),
  createdAt: timestamp("createdAt").defaultNow().notNull(),
  updatedAt: timestamp("updatedAt").defaultNow().onUpdateNow().notNull(),
});

export type AdminContent = typeof adminContent.$inferSelect;
