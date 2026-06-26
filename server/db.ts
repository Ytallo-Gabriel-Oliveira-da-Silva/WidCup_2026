import { and, desc, eq, gte, like, lt, sql } from "drizzle-orm";
import { drizzle } from "drizzle-orm/mysql2";
import {
  adminSessions,
  appFiles,
  appSettings,
  downloadStats,
  emailQueue,
  InsertAdminSession,
  InsertAppFile,
  InsertDownloadStat,
  InsertEmailQueue,
  InsertSystemLog,
  InsertUser,
  InsertWaitlist,
  systemLogs,
  users,
  waitlist,
} from "../drizzle/schema";
import { ENV } from "./_core/env";

let _db: ReturnType<typeof drizzle> | null = null;

export async function getDb() {
  if (!_db && process.env.DATABASE_URL) {
    try {
      _db = drizzle(process.env.DATABASE_URL);
    } catch (error) {
      console.warn("[Database] Failed to connect:", error);
      _db = null;
    }
  }
  return _db;
}

// ─── Users ────────────────────────────────────────────────────────────────────
export async function upsertUser(user: InsertUser): Promise<void> {
  if (!user.openId) throw new Error("User openId is required for upsert");
  const db = await getDb();
  if (!db) return;

  const values: InsertUser = { openId: user.openId };
  const updateSet: Record<string, unknown> = {};
  const textFields = ["name", "email", "loginMethod"] as const;
  textFields.forEach((field) => {
    const value = user[field];
    if (value === undefined) return;
    const normalized = value ?? null;
    values[field] = normalized;
    updateSet[field] = normalized;
  });
  if (user.lastSignedIn !== undefined) {
    values.lastSignedIn = user.lastSignedIn;
    updateSet.lastSignedIn = user.lastSignedIn;
  }
  if (user.role !== undefined) {
    values.role = user.role;
    updateSet.role = user.role;
  } else if (user.openId === ENV.ownerOpenId) {
    values.role = "admin";
    updateSet.role = "admin";
  }
  if (!values.lastSignedIn) values.lastSignedIn = new Date();
  if (Object.keys(updateSet).length === 0) updateSet.lastSignedIn = new Date();

  await db.insert(users).values(values).onDuplicateKeyUpdate({ set: updateSet });
}

export async function getUserByOpenId(openId: string) {
  const db = await getDb();
  if (!db) return undefined;
  const result = await db.select().from(users).where(eq(users.openId, openId)).limit(1);
  return result[0];
}

// ─── Admin Sessions ───────────────────────────────────────────────────────────
export async function createAdminSession(data: InsertAdminSession) {
  const db = await getDb();
  if (!db) throw new Error("DB unavailable");
  await db.insert(adminSessions).values(data);
}

export async function getAdminSession(token: string) {
  const db = await getDb();
  if (!db) return null;
  const result = await db
    .select()
    .from(adminSessions)
    .where(and(eq(adminSessions.token, token), gte(adminSessions.expiresAt, new Date())))
    .limit(1);
  return result[0] ?? null;
}

export async function deleteAdminSession(token: string) {
  const db = await getDb();
  if (!db) return;
  await db.delete(adminSessions).where(eq(adminSessions.token, token));
}

export async function cleanExpiredSessions() {
  const db = await getDb();
  if (!db) return;
  await db.delete(adminSessions).where(lt(adminSessions.expiresAt, new Date()));
}

// ─── Waitlist ─────────────────────────────────────────────────────────────────
export async function addToWaitlist(data: InsertWaitlist) {
  const db = await getDb();
  if (!db) throw new Error("DB unavailable");
  await db.insert(waitlist).values(data);
}

export async function getWaitlistByEmail(email: string) {
  const db = await getDb();
  if (!db) return null;
  const result = await db.select().from(waitlist).where(eq(waitlist.email, email)).limit(1);
  return result[0] ?? null;
}

export async function getWaitlistCount() {
  const db = await getDb();
  if (!db) return 0;
  const result = await db.select({ count: sql<number>`COUNT(*)` }).from(waitlist);
  return Number(result[0]?.count ?? 0);
}

export async function getWaitlistTodayCount() {
  const db = await getDb();
  if (!db) return 0;
  const today = new Date();
  today.setHours(0, 0, 0, 0);
  const result = await db.select({ count: sql<number>`COUNT(*)` }).from(waitlist).where(gte(waitlist.createdAt, today));
  return Number(result[0]?.count ?? 0);
}

export async function getWaitlistYesterdayCount() {
  const db = await getDb();
  if (!db) return 0;
  const yesterday = new Date();
  yesterday.setDate(yesterday.getDate() - 1);
  yesterday.setHours(0, 0, 0, 0);
  const endOfYesterday = new Date(yesterday);
  endOfYesterday.setHours(23, 59, 59, 999);
  const result = await db.select({ count: sql<number>`COUNT(*)` }).from(waitlist).where(sql`${waitlist.createdAt} >= ${yesterday} AND ${waitlist.createdAt} <= ${endOfYesterday}`);
  return Number(result[0]?.count ?? 0);
}

export async function getWaitlistPaginated(page: number, limit: number, search?: string) {
  const db = await getDb();
  if (!db) return { items: [], total: 0 };

  const offset = (page - 1) * limit;
  const whereClause = search
    ? sql`(${waitlist.name} LIKE ${`%${search}%`} OR ${waitlist.email} LIKE ${`%${search}%`})`
    : undefined;

  const items = whereClause
    ? await db.select().from(waitlist).where(whereClause).orderBy(desc(waitlist.createdAt)).limit(limit).offset(offset)
    : await db.select().from(waitlist).orderBy(desc(waitlist.createdAt)).limit(limit).offset(offset);

  const totalResult = whereClause
    ? await db.select({ count: sql<number>`COUNT(*)` }).from(waitlist).where(whereClause)
    : await db.select({ count: sql<number>`COUNT(*)` }).from(waitlist);

  const total = Number(totalResult[0]?.count ?? 0);
  return { items, total, totalPages: Math.ceil(total / limit) };
}

export async function getRecentWaitlist(limit = 5) {
  const db = await getDb();
  if (!db) return [];
  return db.select().from(waitlist).orderBy(desc(waitlist.createdAt)).limit(limit);
}

export async function getWaitlistRegistrationsLast30Days() {
  const db = await getDb();
  if (!db) return [];
  const thirtyDaysAgo = new Date(Date.now() - 30 * 24 * 60 * 60 * 1000);
  // Use DATE(MIN(createdAt)) to satisfy only_full_group_by sql_mode in TiDB/MySQL strict mode
  return db
    .select({
      date: sql<string>`DATE(MIN(${waitlist.createdAt}))`,
      count: sql<number>`COUNT(*)`,
    })
    .from(waitlist)
    .where(gte(waitlist.createdAt, thirtyDaysAgo))
    .groupBy(sql`DATE(${waitlist.createdAt})`)
    .orderBy(sql`DATE(${waitlist.createdAt})`);
}

export async function updateWaitlistStatus(id: number, status: "pending" | "confirmed" | "email_sent" | "email_error" | "unsubscribed") {
  const db = await getDb();
  if (!db) return;
  await db.update(waitlist).set({ status }).where(eq(waitlist.id, id));
}

export async function getPendingEmailWaitlist() {
  const db = await getDb();
  if (!db) return [];
  return db.select().from(waitlist).where(eq(waitlist.status, "pending"));
}

// ─── App Files ────────────────────────────────────────────────────────────────
export async function insertAppFile(data: InsertAppFile) {
  const db = await getDb();
  if (!db) throw new Error("DB unavailable");
  await db.insert(appFiles).values(data);
}

export async function getActiveAppFile(platform: "android" | "ios") {
  const db = await getDb();
  if (!db) return null;
  const result = await db
    .select()
    .from(appFiles)
    .where(and(eq(appFiles.platform, platform), eq(appFiles.status, "active")))
    .orderBy(desc(appFiles.uploadedAt))
    .limit(1);
  return result[0] ?? null;
}

export async function getAllAppFiles() {
  const db = await getDb();
  if (!db) return [];
  return db.select().from(appFiles).orderBy(desc(appFiles.uploadedAt));
}

export async function archiveAppFile(id: number) {
  const db = await getDb();
  if (!db) return;
  await db.update(appFiles).set({ status: "archived" }).where(eq(appFiles.id, id));
}

export async function deleteAppFile(id: number) {
  const db = await getDb();
  if (!db) return;
  await db.update(appFiles).set({ status: "deleted" }).where(eq(appFiles.id, id));
}

// ─── Email Queue ──────────────────────────────────────────────────────────────
export async function addToEmailQueue(data: InsertEmailQueue) {
  const db = await getDb();
  if (!db) throw new Error("DB unavailable");
  await db.insert(emailQueue).values(data);
}

export async function getPendingEmails(limit = 10) {
  const db = await getDb();
  if (!db) return [];
  return db
    .select()
    .from(emailQueue)
    .where(eq(emailQueue.status, "pending"))
    .orderBy(emailQueue.createdAt)
    .limit(limit);
}

export async function updateEmailStatus(
  id: number,
  status: "pending" | "sending" | "sent" | "error" | "cancelled" | "resent",
  errorMsg?: string
) {
  const db = await getDb();
  if (!db) return;
  const updateData: Record<string, unknown> = { status };
  if (status === "sent" || status === "resent") updateData.sentAt = new Date();
  if (errorMsg !== undefined) updateData.errorMsg = errorMsg;
  await db.update(emailQueue).set(updateData).where(eq(emailQueue.id, id));
}

export async function incrementEmailAttempts(id: number) {
  const db = await getDb();
  if (!db) return;
  await db.update(emailQueue).set({ attempts: sql`${emailQueue.attempts} + 1` }).where(eq(emailQueue.id, id));
}

export async function getEmailStats() {
  const db = await getDb();
  if (!db) return { pending: 0, sent: 0, error: 0, total: 0 };
  const result = await db
    .select({ status: emailQueue.status, count: sql<number>`COUNT(*)` })
    .from(emailQueue)
    .groupBy(emailQueue.status);
  const stats = { pending: 0, sent: 0, error: 0, total: 0 };
  result.forEach((r) => {
    const count = Number(r.count);
    stats.total += count;
    if (r.status === "pending" || r.status === "sending") stats.pending += count;
    if (r.status === "sent" || r.status === "resent") stats.sent += count;
    if (r.status === "error") stats.error += count;
  });
  return stats;
}

export async function getEmailQueuePaginated(page: number, limit: number, status?: string) {
  const db = await getDb();
  if (!db) return { items: [], total: 0 };
  const offset = (page - 1) * limit;

  const query = db
    .select({
      id: emailQueue.id,
      waitlistId: emailQueue.waitlistId,
      type: emailQueue.type,
      status: emailQueue.status,
      attempts: emailQueue.attempts,
      errorMsg: emailQueue.errorMsg,
      sentAt: emailQueue.sentAt,
      createdAt: emailQueue.createdAt,
      name: waitlist.name,
      email: waitlist.email,
    })
    .from(emailQueue)
    .leftJoin(waitlist, eq(emailQueue.waitlistId, waitlist.id));

  const items = status
    ? await query.where(eq(emailQueue.status, status as "pending" | "sending" | "sent" | "error" | "cancelled" | "resent")).orderBy(desc(emailQueue.createdAt)).limit(limit).offset(offset)
    : await query.orderBy(desc(emailQueue.createdAt)).limit(limit).offset(offset);

  const totalResult = status
    ? await db.select({ count: sql<number>`COUNT(*)` }).from(emailQueue).where(eq(emailQueue.status, status as "pending" | "sending" | "sent" | "error" | "cancelled" | "resent"))
    : await db.select({ count: sql<number>`COUNT(*)` }).from(emailQueue);

  const total2 = Number(totalResult[0]?.count ?? 0);
  return { items, total: total2, totalPages: Math.ceil(total2 / limit) };
}

// ─── System Logs ──────────────────────────────────────────────────────────────
export async function addSystemLog(data: InsertSystemLog) {
  const db = await getDb();
  if (!db) return;
  await db.insert(systemLogs).values(data);
}

export async function getSystemLogsPaginated(page: number, limit: number, level?: string, type?: string) {
  const db = await getDb();
  if (!db) return { items: [], total: 0 };
  const offset = (page - 1) * limit;

  const conditions = [];
  if (level) conditions.push(eq(systemLogs.level, level as "info" | "warning" | "error" | "critical"));
  if (type) conditions.push(eq(systemLogs.type, type as "login" | "logout" | "register" | "upload" | "download" | "publish" | "email" | "system" | "error" | "security" | "config" | "backup"));

  const whereClause = conditions.length > 0 ? and(...conditions) : undefined;

  const items = whereClause
    ? await db.select().from(systemLogs).where(whereClause).orderBy(desc(systemLogs.createdAt)).limit(limit).offset(offset)
    : await db.select().from(systemLogs).orderBy(desc(systemLogs.createdAt)).limit(limit).offset(offset);

  const totalResult = whereClause
    ? await db.select({ count: sql<number>`COUNT(*)` }).from(systemLogs).where(whereClause)
    : await db.select({ count: sql<number>`COUNT(*)` }).from(systemLogs);

  const total3 = Number(totalResult[0]?.count ?? 0);
  return { items, total: total3, totalPages: Math.ceil(total3 / limit) };
}

export async function getRecentLogs(limit = 5) {
  const db = await getDb();
  if (!db) return [];
  return db.select().from(systemLogs).orderBy(desc(systemLogs.createdAt)).limit(limit);
}

// ─── App Settings ─────────────────────────────────────────────────────────────
export async function getSetting(key: string): Promise<string | null> {
  const db = await getDb();
  if (!db) return null;
  const result = await db.select().from(appSettings).where(eq(appSettings.key, key)).limit(1);
  return result[0]?.value ?? null;
}

export async function getAllSettings(): Promise<Record<string, string>> {
  const db = await getDb();
  if (!db) return {};
  const result = await db.select().from(appSettings);
  return Object.fromEntries(result.map((r) => [r.key, r.value ?? ""]));
}

export async function setSetting(key: string, value: string) {
  const db = await getDb();
  if (!db) throw new Error("DB unavailable");
  await db
    .insert(appSettings)
    .values({ key, value })
    .onDuplicateKeyUpdate({ set: { value } });
}

export async function setSettings(settings: Record<string, string>) {
  const db = await getDb();
  if (!db) throw new Error("DB unavailable");
  for (const [key, value] of Object.entries(settings)) {
    await db.insert(appSettings).values({ key, value }).onDuplicateKeyUpdate({ set: { value } });
  }
}

// ─── Download Stats ───────────────────────────────────────────────────────────
export async function recordDownload(data: InsertDownloadStat) {
  const db = await getDb();
  if (!db) return;
  await db.insert(downloadStats).values(data);
}

export async function getDownloadStats() {
  const db = await getDb();
  if (!db) return { android: 0, ios: 0, total: 0 };
  const result = await db
    .select({ platform: downloadStats.platform, count: sql<number>`COUNT(*)` })
    .from(downloadStats)
    .groupBy(downloadStats.platform);
  const stats = { android: 0, ios: 0, total: 0 };
  result.forEach((r) => {
    const count = Number(r.count);
    stats.total += count;
    if (r.platform === "android") stats.android = count;
    if (r.platform === "ios") stats.ios = count;
  });
  return stats;
}
