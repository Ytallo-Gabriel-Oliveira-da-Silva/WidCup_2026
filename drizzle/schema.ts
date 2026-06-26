import {
  bigint,
  int,
  mysqlEnum,
  mysqlTable,
  text,
  timestamp,
  varchar,
} from "drizzle-orm/mysql-core";

// ─── Users (OAuth - kept for system compatibility) ───────────────────────────
export const users = mysqlTable("users", {
  id: int("id").autoincrement().primaryKey(),
  openId: varchar("openId", { length: 64 }).notNull().unique(),
  name: text("name"),
  email: varchar("email", { length: 320 }),
  loginMethod: varchar("loginMethod", { length: 64 }),
  role: mysqlEnum("role", ["user", "admin"]).default("user").notNull(),
  createdAt: timestamp("createdAt").defaultNow().notNull(),
  updatedAt: timestamp("updatedAt").defaultNow().onUpdateNow().notNull(),
  lastSignedIn: timestamp("lastSignedIn").defaultNow().notNull(),
});

export type User = typeof users.$inferSelect;
export type InsertUser = typeof users.$inferInsert;

// ─── Waitlist ─────────────────────────────────────────────────────────────────
export const waitlist = mysqlTable("waitlist", {
  id: int("id").autoincrement().primaryKey(),
  name: varchar("name", { length: 255 }).notNull(),
  email: varchar("email", { length: 320 }).notNull().unique(),
  country: varchar("country", { length: 100 }),
  language: varchar("language", { length: 50 }),
  ip: varchar("ip", { length: 64 }),
  source: varchar("source", { length: 100 }).default("landing_page"),
  status: mysqlEnum("status", [
    "pending",
    "confirmed",
    "email_sent",
    "email_error",
    "unsubscribed",
  ])
    .default("pending")
    .notNull(),
  createdAt: timestamp("createdAt").defaultNow().notNull(),
  updatedAt: timestamp("updatedAt").defaultNow().onUpdateNow().notNull(),
});

export type Waitlist = typeof waitlist.$inferSelect;
export type InsertWaitlist = typeof waitlist.$inferInsert;

// ─── App Files (APK / AAB / IPA) ─────────────────────────────────────────────
export const appFiles = mysqlTable("app_files", {
  id: int("id").autoincrement().primaryKey(),
  platform: mysqlEnum("platform", ["android", "ios"]).notNull(),
  fileType: mysqlEnum("fileType", ["apk", "aab", "ipa"]).notNull(),
  filename: varchar("filename", { length: 500 }).notNull(),
  fileKey: varchar("fileKey", { length: 500 }).notNull(),
  fileUrl: text("fileUrl").notNull(),
  version: varchar("version", { length: 50 }),
  size: bigint("size", { mode: "number" }),
  status: mysqlEnum("status", ["active", "archived", "deleted"])
    .default("active")
    .notNull(),
  uploadedAt: timestamp("uploadedAt").defaultNow().notNull(),
});

export type AppFile = typeof appFiles.$inferSelect;
export type InsertAppFile = typeof appFiles.$inferInsert;

// ─── Email Queue ──────────────────────────────────────────────────────────────
export const emailQueue = mysqlTable("email_queue", {
  id: int("id").autoincrement().primaryKey(),
  waitlistId: int("waitlistId").notNull(),
  type: mysqlEnum("type", ["confirmation", "launch", "update", "announcement"])
    .default("confirmation")
    .notNull(),
  status: mysqlEnum("status", [
    "pending",
    "sending",
    "sent",
    "error",
    "cancelled",
    "resent",
  ])
    .default("pending")
    .notNull(),
  attempts: int("attempts").default(0).notNull(),
  errorMsg: text("errorMsg"),
  sentAt: timestamp("sentAt"),
  createdAt: timestamp("createdAt").defaultNow().notNull(),
  updatedAt: timestamp("updatedAt").defaultNow().onUpdateNow().notNull(),
});

export type EmailQueue = typeof emailQueue.$inferSelect;
export type InsertEmailQueue = typeof emailQueue.$inferInsert;

// ─── System Logs ──────────────────────────────────────────────────────────────
export const systemLogs = mysqlTable("system_logs", {
  id: int("id").autoincrement().primaryKey(),
  level: mysqlEnum("level", ["info", "warning", "error", "critical"])
    .default("info")
    .notNull(),
  type: mysqlEnum("type", [
    "login",
    "logout",
    "register",
    "upload",
    "download",
    "publish",
    "email",
    "system",
    "error",
    "security",
    "config",
    "backup",
  ])
    .default("system")
    .notNull(),
  message: text("message").notNull(),
  ip: varchar("ip", { length: 64 }),
  userAgent: text("userAgent"),
  metadata: text("metadata"), // JSON string for extra data
  createdAt: timestamp("createdAt").defaultNow().notNull(),
});

export type SystemLog = typeof systemLogs.$inferSelect;
export type InsertSystemLog = typeof systemLogs.$inferInsert;

// ─── App Settings ─────────────────────────────────────────────────────────────
export const appSettings = mysqlTable("app_settings", {
  id: int("id").autoincrement().primaryKey(),
  key: varchar("key", { length: 100 }).notNull().unique(),
  value: text("value"),
  updatedAt: timestamp("updatedAt").defaultNow().onUpdateNow().notNull(),
});

export type AppSetting = typeof appSettings.$inferSelect;
export type InsertAppSetting = typeof appSettings.$inferInsert;

// ─── Download Stats ───────────────────────────────────────────────────────────
export const downloadStats = mysqlTable("download_stats", {
  id: int("id").autoincrement().primaryKey(),
  platform: mysqlEnum("platform", ["android", "ios"]).notNull(),
  fileId: int("fileId"),
  version: varchar("version", { length: 50 }),
  ip: varchar("ip", { length: 64 }),
  userAgent: text("userAgent"),
  downloadedAt: timestamp("downloadedAt").defaultNow().notNull(),
});

export type DownloadStat = typeof downloadStats.$inferSelect;
export type InsertDownloadStat = typeof downloadStats.$inferInsert;

// ─── Admin Sessions ───────────────────────────────────────────────────────────
export const adminSessions = mysqlTable("admin_sessions", {
  id: int("id").autoincrement().primaryKey(),
  token: varchar("token", { length: 256 }).notNull().unique(),
  ip: varchar("ip", { length: 64 }),
  userAgent: text("userAgent"),
  expiresAt: timestamp("expiresAt").notNull(),
  createdAt: timestamp("createdAt").defaultNow().notNull(),
});

export type AdminSession = typeof adminSessions.$inferSelect;
export type InsertAdminSession = typeof adminSessions.$inferInsert;
