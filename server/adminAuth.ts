/**
 * WidCup Admin Authentication
 * Uses a secret Admin Key (no OAuth) stored as an environment variable.
 * Sessions are stored in the database with expiry.
 */

import { nanoid } from "nanoid";
import { addSystemLog, cleanExpiredSessions, createAdminSession, deleteAdminSession, getAdminSession } from "./db";
import type { Request } from "express";

const ADMIN_SESSION_COOKIE = "widcup_admin_session";
const SESSION_DURATION_MS = 24 * 60 * 60 * 1000; // 24 hours

export function getAdminKey(): string {
  return process.env.ADMIN_KEY || "widcup-admin-2026";
}

export function getClientIp(req: Request): string {
  const forwarded = req.headers["x-forwarded-for"];
  if (typeof forwarded === "string") return forwarded.split(",")[0].trim();
  return req.socket?.remoteAddress || "unknown";
}

export async function createSession(req: Request): Promise<string> {
  const token = nanoid(64);
  const expiresAt = new Date(Date.now() + SESSION_DURATION_MS);
  await cleanExpiredSessions();
  await createAdminSession({
    token,
    ip: getClientIp(req),
    userAgent: req.headers["user-agent"] || null,
    expiresAt,
  });
  return token;
}

export async function validateSession(token: string | undefined): Promise<boolean> {
  if (!token) return false;
  const session = await getAdminSession(token);
  return session !== null;
}

export async function destroySession(token: string, req: Request): Promise<void> {
  await deleteAdminSession(token);
  await addSystemLog({
    level: "info",
    type: "logout",
    message: "Administrador desconectado",
    ip: getClientIp(req),
    userAgent: req.headers["user-agent"] || null,
  });
}

export function getSessionToken(req: Request): string | undefined {
  // Check cookie
  const cookieHeader = req.headers.cookie || "";
  const cookies = Object.fromEntries(
    cookieHeader.split(";").map((c) => {
      const [k, ...v] = c.trim().split("=");
      return [k?.trim(), v.join("=")];
    })
  );
  if (cookies[ADMIN_SESSION_COOKIE]) return cookies[ADMIN_SESSION_COOKIE];

  // Check Authorization header
  const auth = req.headers.authorization;
  if (auth?.startsWith("Bearer ")) return auth.slice(7);

  return undefined;
}

export { ADMIN_SESSION_COOKIE };
