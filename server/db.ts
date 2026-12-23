import { and, eq, isNull } from "drizzle-orm";
import { drizzle } from "drizzle-orm/mysql2";
import mysql from "mysql2/promise";
import { InsertLearnerLessonProgress, InsertUser, adminContent, learnerLessonProgress, learnerState, users } from "../drizzle/schema";
import { ENV } from './_core/env';
import { parseContentPayload, parsePublicContentPayload } from "../shared/content-validation";

// The managed database closes a connection after about 340 seconds without
// traffic, and TCP keep-alive does not prevent it. Keep this pool when changing
// the file: it closes idle connections first, so a request after a quiet period
// does not pick up a connection the server already dropped.
const IDLE_TIMEOUT_MS = 240_000;
const CONNECTION_LOST_CODES = new Set(["PROTOCOL_CONNECTION_LOST", "ECONNRESET", "EPIPE"]);

function isConnectionLost(error: unknown): boolean {
  const code = (error as { code?: unknown } | null)?.code;
  return typeof code === "string" && CONNECTION_LOST_CODES.has(code);
}

function isReadStatement(query: unknown): boolean {
  const sql = typeof query === "string" ? query : (query as { sql?: unknown } | null)?.sql;
  return typeof sql === "string" && /^\s*(select|show)\b/i.test(sql);
}

function createDb(uri: string) {
  const pool = mysql.createPool({
    uri,
    connectionLimit: 10,
    // mysql2 closes idle connections only when maxIdle is below connectionLimit.
    maxIdle: 5,
    idleTimeout: IDLE_TIMEOUT_MS,
  });

  // Retry a read once on another connection when its connection was lost.
  // Writes are not retried: a lost connection cannot tell whether they applied.
  for (const method of ["query", "execute"] as const) {
    const run = pool[method].bind(pool) as (...args: unknown[]) => Promise<unknown>;
    const runWithRetry = async (...args: unknown[]) => {
      try {
        return await run(...args);
      } catch (error) {
        if (!isReadStatement(args[0]) || !isConnectionLost(error)) throw error;
        return run(...args);
      }
    };
    Object.assign(pool, { [method]: runWithRetry });
  }

  return drizzle(pool);
}

let _db: ReturnType<typeof createDb> | null = null;

// Lazily create the drizzle instance so local tooling can run without a DB.
export async function getDb() {
  if (!_db && process.env.DATABASE_URL) {
    try {
      _db = createDb(process.env.DATABASE_URL);
    } catch (error) {
      console.warn("[Database] Failed to connect:", error);
      _db = null;
    }
  }
  return _db;
}

function getAffectedRows(result: unknown): number {
  const header = Array.isArray(result) ? result[0] : result;
  const affectedRows = (header as { affectedRows?: unknown } | null)?.affectedRows;
  return typeof affectedRows === "number" ? affectedRows : 0;
}

function isDuplicateEntryError(error: unknown): boolean {
  let current: unknown = error;
  for (let depth = 0; depth < 4 && current && typeof current === "object"; depth++) {
    const candidate = current as { code?: unknown; errno?: unknown; cause?: unknown };
    if (candidate.code === "ER_DUP_ENTRY" || candidate.errno === 1062) return true;
    current = candidate.cause;
  }
  return false;
}

function safeDbErrorCode(error: unknown): string {
  let current: unknown = error;
  for (let depth = 0; depth < 4 && current && typeof current === "object"; depth++) {
    const candidate = current as { code?: unknown; errno?: unknown; cause?: unknown };
    if (typeof candidate.code === "string" && /^[A-Z0-9_]{1,40}$/.test(candidate.code)) {
      return candidate.code;
    }
    if (typeof candidate.errno === "number" && Number.isInteger(candidate.errno)) {
      return `ERRNO_${candidate.errno}`;
    }
    current = candidate.cause;
  }
  return "UNKNOWN";
}

function buildUserWrite(user: InsertUser): {
  values: InsertUser;
  updateSet: Record<string, unknown>;
} {
  if (!user.openId) {
    throw new Error("User openId is required for upsert");
  }

  const values: InsertUser = {
    openId: user.openId,
  };
  const updateSet: Record<string, unknown> = {};

  const textFields = ["name", "email", "loginMethod", "teamRole"] as const;
  type TextField = (typeof textFields)[number];

  const assignNullable = (field: TextField) => {
    const value = user[field];
    if (value === undefined) return;
    const normalized = value ?? null;
    values[field] = normalized;
    updateSet[field] = normalized;
  };

  textFields.forEach(assignNullable);

  if (user.lastSignedIn !== undefined) {
    values.lastSignedIn = user.lastSignedIn;
    updateSet.lastSignedIn = user.lastSignedIn;
  }
  if (user.role !== undefined) {
    values.role = user.role;
    updateSet.role = user.role;
  } else if (user.openId === ENV.ownerOpenId) {
    values.role = 'admin';
    updateSet.role = 'admin';
  }

  if (!values.lastSignedIn) {
    values.lastSignedIn = new Date();
  }

  if (Object.keys(updateSet).length === 0) {
    updateSet.lastSignedIn = new Date();
  }

  return { values, updateSet };
}

export async function upsertUser(user: InsertUser): Promise<void> {
  const { values, updateSet } = buildUserWrite(user);
  const db = await getDb();
  if (!db) {
    throw new Error("Database is not available");
  }

  try {
    await db.insert(users).values(values).onDuplicateKeyUpdate({
      set: updateSet,
    });
  } catch (error) {
    console.error(`[Database] Failed to upsert user (${safeDbErrorCode(error)})`);
    throw error;
  }
}

// First-time JWT/Preview sync: insert only when absent so a concurrent OAuth or
// first sync on another instance is never overwritten.
export async function createUserIfAbsent(
  user: InsertUser,
): Promise<{ inserted: boolean }> {
  const { values } = buildUserWrite(user);
  const db = await getDb();
  if (!db) {
    throw new Error("Database is not available");
  }
  try {
    await db.insert(users).values(values);
    return { inserted: true };
  } catch (error) {
    if (isDuplicateEntryError(error)) {
      return { inserted: false };
    }
    console.error(`[Database] Failed to create user (${safeDbErrorCode(error)})`);
    throw error;
  }
}

export async function getUserByOpenId(openId: string) {
  const db = await getDb();
  if (!db) {
    console.warn("[Database] Cannot get user: database not available");
    return undefined;
  }

  const result = await db.select().from(users).where(eq(users.openId, openId)).limit(1);

  return result.length > 0 ? result[0] : undefined;
}

/** Bootstrap only: if the installation has no site admin, promote the current authenticated account. */
export async function ensureFirstAdmin(userId: number): Promise<boolean> {
  const db = await getDb();
  if (!db) return false;
  const admins = await db.select({ id: users.id }).from(users).where(eq(users.role, "admin")).limit(1);
  if (admins.length > 0) return false;
  const result = await db.update(users).set({ role: "admin" }).where(eq(users.id, userId));
  return getAffectedRows(result) === 1;
}

// Conditional role update: called only when teamRole changes or 401 clears it,
// so unchanged refreshes never write DB or invalidate other instances' TTL.
// The existing unique openId bounds this update to at most one row.
export async function updateUserTeamRole(
  openId: string,
  expectedRole: string | null,
  teamRole: string | null,
  lastSignedIn: Date,
): Promise<{ updated: boolean }> {
  const db = await getDb();
  if (!db) throw new Error("Database is not available");
  const result = await db.update(users).set({ teamRole, lastSignedIn }).where(and(
    eq(users.openId, openId),
    expectedRole === null ? isNull(users.teamRole) : eq(users.teamRole, expectedRole),
  ));
  return { updated: getAffectedRows(result) === 1 };
}

export async function getLessonProgressForUser(userId: number) {
  const db = await getDb();
  if (!db) return [];

  return db.select({
    lessonId: learnerLessonProgress.lessonId,
    progress: learnerLessonProgress.progress,
    completedAt: learnerLessonProgress.completedAt,
    updatedAt: learnerLessonProgress.updatedAt,
  }).from(learnerLessonProgress).where(eq(learnerLessonProgress.userId, userId));
}

export async function upsertLessonProgressForUser(
  userId: number,
  progress: Omit<InsertLearnerLessonProgress, "userId">,
) {
  const db = await getDb();
  if (!db) throw new Error("Database is not available");

  const normalizedProgress = Math.max(0, Math.min(100, Math.trunc(progress.progress ?? 0)));
  const completedAt = normalizedProgress >= 100 ? new Date() : null;
  await db.insert(learnerLessonProgress).values({
    userId,
    lessonId: progress.lessonId,
    progress: normalizedProgress,
    completedAt,
  }).onDuplicateKeyUpdate({
    set: {
      progress: normalizedProgress,
      completedAt,
      updatedAt: new Date(),
    },
  });

  return { lessonId: progress.lessonId, progress: normalizedProgress, completedAt };
}

export async function getLearnerStateForUser(userId: number) {
  const db = await getDb();
  if (!db) return [];
  return db.select({ stateKey: learnerState.stateKey, payload: learnerState.payload, updatedAt: learnerState.updatedAt })
    .from(learnerState).where(eq(learnerState.userId, userId));
}

export async function upsertLearnerStateForUser(userId: number, stateKey: string, payload: unknown) {
  const db = await getDb();
  if (!db) throw new Error("Database is not available");
  const serialized = JSON.stringify(payload);
  await db.insert(learnerState).values({ userId, stateKey, payload: serialized }).onDuplicateKeyUpdate({
    set: { payload: serialized, updatedAt: new Date() },
  });
  return { stateKey, payload };
}

export async function getAdminContent() {
  const db = await getDb();
  if (!db) return [];
  return db.select({ contentKey: adminContent.contentKey, payload: adminContent.payload, updatedBy: adminContent.updatedBy, updatedAt: adminContent.updatedAt })
    .from(adminContent);
}

export async function getPublishedContent() {
  const db = await getDb();
  if (!db) return [];
  const records = await db.select({ contentKey: adminContent.contentKey, payload: adminContent.payload, updatedAt: adminContent.updatedAt }).from(adminContent);
  return records.flatMap(record => {
    try {
      const payload = parsePublicContentPayload(record.contentKey, JSON.parse(record.payload));
      return payload ? [{ ...record, payload: JSON.stringify(payload) }] : [];
    } catch { return []; }
  });
}

export async function upsertAdminContent(userId: number, contentKey: string, payload: unknown) {
  const validated = parseContentPayload(contentKey, payload);
  const db = await getDb();
  if (!db) throw new Error("Database is not available");
  const serialized = JSON.stringify(validated);
  await db.insert(adminContent).values({ contentKey, payload: serialized, updatedBy: userId }).onDuplicateKeyUpdate({
    set: { payload: serialized, updatedBy: userId, updatedAt: new Date() },
  });
  return { contentKey, payload: validated };
}

export async function getUsersForAdmin() {
  const db = await getDb();
  if (!db) return [];
  return db.select({ id: users.id, name: users.name, email: users.email, role: users.role, teamRole: users.teamRole, lastSignedIn: users.lastSignedIn })
    .from(users);
}

export async function updateUserRoleForAdmin(actorId: number, targetId: number, role: "user" | "admin") {
  const db = await getDb();
  if (!db) throw new Error("Database is not available");
  const target = await db.select({ id: users.id, role: users.role }).from(users).where(eq(users.id, targetId)).limit(1);
  if (!target[0]) throw new Error("User not found");
  if (actorId === targetId && role !== "admin") throw new Error("You cannot remove your own admin access");
  if (target[0].role === "admin" && role === "user") {
    const admins = await db.select({ id: users.id }).from(users).where(eq(users.role, "admin"));
    if (admins.length <= 1) throw new Error("At least one admin must remain");
  }
  await db.update(users).set({ role }).where(eq(users.id, targetId));
  return { targetId, role };
}
