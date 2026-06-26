/**
 * Dedicated Express routes for admin authentication.
 * These live outside tRPC so we can set/clear cookies before the response is sent.
 */

import type { Express } from "express";
import { addSystemLog, createAdminSession as createAdminSessionDb, cleanExpiredSessions } from "./db";
import {
  ADMIN_SESSION_COOKIE,
  getAdminKey,
  getClientIp,
  getSessionToken,
  validateSession,
  destroySession,
} from "./adminAuth";
import { nanoid } from "nanoid";

const SESSION_DURATION_MS = 24 * 60 * 60 * 1000; // 24 hours

// Simple in-memory rate limiter
const rateLimitMap = new Map<string, { count: number; resetAt: number }>();
function checkRateLimit(key: string, maxRequests = 5, windowMs = 60000): boolean {
  const now = Date.now();
  const entry = rateLimitMap.get(key);
  if (!entry || entry.resetAt < now) {
    rateLimitMap.set(key, { count: 1, resetAt: now + windowMs });
    return true;
  }
  if (entry.count >= maxRequests) return false;
  entry.count++;
  return true;
}

export function registerAdminRoutes(app: Express) {
  // POST /api/admin/login — validate key and set session cookie
  app.post("/api/admin/login", async (req, res) => {
    const ip = getClientIp(req);
    const { key } = req.body || {};

    if (!checkRateLimit(`admin_login_${ip}`, 5, 60000)) {
      await addSystemLog({
        level: "warning",
        type: "security",
        message: "Tentativa de login bloqueada por rate limit",
        ip,
        userAgent: req.headers["user-agent"] || null,
      });
      return res.status(429).json({ error: "Muitas tentativas. Aguarde 1 minuto." });
    }

    if (!key || key !== getAdminKey()) {
      await addSystemLog({
        level: "warning",
        type: "security",
        message: "Tentativa de login com chave inválida",
        ip,
        userAgent: req.headers["user-agent"] || null,
      });
      return res.status(401).json({ error: "Chave administrativa inválida." });
    }

    // Create session
    const token = nanoid(64);
    const expiresAt = new Date(Date.now() + SESSION_DURATION_MS);
    await cleanExpiredSessions();
    await createAdminSessionDb({ token, ip, userAgent: req.headers["user-agent"] || null, expiresAt });

    await addSystemLog({
      level: "info",
      type: "login",
      message: "Administrador autenticado com sucesso",
      ip,
      userAgent: req.headers["user-agent"] || null,
    });

    // Set cookie BEFORE sending response
    const isSecure = req.protocol === "https" || req.headers["x-forwarded-proto"] === "https";
    res.cookie(ADMIN_SESSION_COOKIE, token, {
      httpOnly: true,
      secure: isSecure,
      sameSite: isSecure ? "none" : "lax",
      maxAge: SESSION_DURATION_MS,
      path: "/",
    });

    return res.json({ success: true });
  });

  // POST /api/admin/logout — clear session cookie
  app.post("/api/admin/logout", async (req, res) => {
    const token = getSessionToken(req);
    if (token) {
      await destroySession(token, req);
    }
    res.clearCookie(ADMIN_SESSION_COOKIE, { path: "/" });
    return res.json({ success: true });
  });

  // GET /api/admin/check — check if session is valid
  app.get("/api/admin/check", async (req, res) => {
    const token = getSessionToken(req);
    const authenticated = await validateSession(token);
    return res.json({ authenticated });
  });
}
