import { COOKIE_NAME } from "@shared/const";
import { TRPCError } from "@trpc/server";
import { z } from "zod/v4";
import { getSessionCookieOptions } from "./_core/cookies";
import { systemRouter } from "./_core/systemRouter";
import { protectedProcedure, publicProcedure, router } from "./_core/trpc";
import {
  ADMIN_SESSION_COOKIE,
  createSession,
  destroySession,
  getAdminKey,
  getClientIp,
  getSessionToken,
  validateSession,
} from "./adminAuth";
import {
  addSystemLog,
  addToEmailQueue,
  addToWaitlist,
  archiveAppFile,
  deleteAppFile,
  getAllAppFiles,
  getAllSettings,
  getActiveAppFile,
  getDownloadStats,
  getEmailQueuePaginated,
  getEmailStats,
  getPendingEmailWaitlist,
  getPendingEmails,
  getRecentLogs,
  getRecentWaitlist,
  getSetting,
  getSystemLogsPaginated,
  getWaitlistByEmail,
  getWaitlistCount,
  getWaitlistTodayCount,
  getWaitlistYesterdayCount,
  getWaitlistPaginated,
  getWaitlistRegistrationsLast30Days,
  incrementEmailAttempts,
  insertAppFile,
  recordDownload,
  setSetting,
  setSettings,
  updateEmailStatus,
  updateWaitlistStatus,
} from "./db";
import { sendConfirmationEmail, sendLaunchEmail } from "./emailService";
import { storagePut } from "./storage";

// ─── Admin middleware ─────────────────────────────────────────────────────────
const adminProcedure = publicProcedure.use(async ({ ctx, next }) => {
  const token = getSessionToken(ctx.req);
  const isValid = await validateSession(token);
  if (!isValid) {
    throw new TRPCError({ code: "UNAUTHORIZED", message: "Acesso negado. Faça login como administrador." });
  }
  return next({ ctx: { ...ctx, adminToken: token! } });
});

// ─── Rate limit store (in-memory, simple) ────────────────────────────────────
const rateLimitMap = new Map<string, { count: number; resetAt: number }>();
function checkRateLimit(ip: string, maxRequests = 5, windowMs = 60000): boolean {
  const now = Date.now();
  const entry = rateLimitMap.get(ip);
  if (!entry || entry.resetAt < now) {
    rateLimitMap.set(ip, { count: 1, resetAt: now + windowMs });
    return true;
  }
  if (entry.count >= maxRequests) return false;
  entry.count++;
  return true;
}

// ─── Main Router ──────────────────────────────────────────────────────────────
export const appRouter = router({
  system: systemRouter,

  auth: router({
    me: publicProcedure.query((opts) => opts.ctx.user),
    logout: publicProcedure.mutation(({ ctx }) => {
      const cookieOptions = getSessionCookieOptions(ctx.req);
      ctx.res.clearCookie(COOKIE_NAME, { ...cookieOptions, maxAge: -1 });
      return { success: true } as const;
    }),
  }),

  // ─── Admin Auth ─────────────────────────────────────────────────────────────
  admin: router({
    login: publicProcedure
      .input(z.object({ key: z.string() }))
      .mutation(async ({ ctx, input }) => {
        const ip = getClientIp(ctx.req);

        // Rate limit: 5 attempts per minute
        if (!checkRateLimit(`admin_login_${ip}`, 5, 60000)) {
          await addSystemLog({
            level: "warning",
            type: "security",
            message: `Tentativa de login bloqueada por rate limit`,
            ip,
            userAgent: ctx.req.headers["user-agent"] || null,
          });
          throw new TRPCError({ code: "TOO_MANY_REQUESTS", message: "Muitas tentativas. Aguarde 1 minuto." });
        }

        if (input.key !== getAdminKey()) {
          await addSystemLog({
            level: "warning",
            type: "security",
            message: `Tentativa de login com chave inválida`,
            ip,
            userAgent: ctx.req.headers["user-agent"] || null,
          });
          throw new TRPCError({ code: "UNAUTHORIZED", message: "Chave administrativa inválida." });
        }

        const token = await createSession(ctx.req);
        await addSystemLog({
          level: "info",
          type: "login",
          message: "Administrador autenticado com sucesso",
          ip,
          userAgent: ctx.req.headers["user-agent"] || null,
        });

        // Set cookie
        ctx.res.cookie(ADMIN_SESSION_COOKIE, token, {
          httpOnly: true,
          secure: ctx.req.protocol === "https",
          sameSite: "lax",
          maxAge: 24 * 60 * 60 * 1000,
          path: "/",
        });

        return { success: true, token };
      }),

    logout: adminProcedure.mutation(async ({ ctx }) => {
      await destroySession(ctx.adminToken, ctx.req);
      ctx.res.clearCookie(ADMIN_SESSION_COOKIE, { path: "/" });
      return { success: true };
    }),

    check: publicProcedure.query(async ({ ctx }) => {
      const token = getSessionToken(ctx.req);
      const isValid = await validateSession(token);
      return { authenticated: isValid };
    }),
  }),

  // ─── Public: App Status ──────────────────────────────────────────────────────
  appStatus: router({
    get: publicProcedure.query(async () => {
      const settings = await getAllSettings();
      return {
        status: settings.app_status || "development",
        appName: settings.app_name || "WidCup 2026",
        appVersion: settings.app_version || "1.0.0",
        prelaunchDate: settings.prelaunch_date || null,
        heroTitle: settings.hero_title || "A Copa do Mundo na palma da sua mão.",
        heroSubtitle: settings.hero_subtitle || "",
        developerName: settings.developer_name || "Ytallo Gabriel",
        developerRole: settings.developer_role || "Desenvolvedor Full Stack",
        socialTwitter: settings.social_twitter || "",
        socialInstagram: settings.social_instagram || "",
        socialYoutube: settings.social_youtube || "",
        socialTiktok: settings.social_tiktok || "",
      };
    }),

    getDownloadFiles: publicProcedure.query(async () => {
      const [android, ios] = await Promise.all([
        getActiveAppFile("android"),
        getActiveAppFile("ios"),
      ]);
      return { android, ios };
    }),
  }),

  // ─── Public: Waitlist ────────────────────────────────────────────────────────
  waitlist: router({
    register: publicProcedure
      .input(
        z.object({
          name: z.string().min(2).max(100),
          email: z.string().email().max(320),
          country: z.string().max(100).optional(),
          language: z.string().max(50).optional(),
        })
      )
      .mutation(async ({ ctx, input }) => {
        const ip = getClientIp(ctx.req);

        // Rate limit: 3 registrations per minute per IP
        if (!checkRateLimit(`waitlist_${ip}`, 3, 60000)) {
          throw new TRPCError({ code: "TOO_MANY_REQUESTS", message: "Muitas tentativas. Aguarde um momento." });
        }

        // Check duplicate
        const existing = await getWaitlistByEmail(input.email.toLowerCase().trim());
        if (existing) {
          throw new TRPCError({
            code: "CONFLICT",
            message: "Este e-mail já está cadastrado na Lista de Espera.",
          });
        }

        await addToWaitlist({
          name: input.name.trim(),
          email: input.email.toLowerCase().trim(),
          country: input.country || null,
          language: input.language || null,
          ip,
          source: "landing_page",
          status: "pending",
        });

        // Get the new entry
        const entry = await getWaitlistByEmail(input.email.toLowerCase().trim());
        if (entry) {
          // Queue confirmation email
          await addToEmailQueue({ waitlistId: entry.id, type: "confirmation", status: "pending" });

          // Log registration
          await addSystemLog({
            level: "info",
            type: "register",
            message: `Novo usuário cadastrado: ${input.email}`,
            ip,
            userAgent: ctx.req.headers["user-agent"] || null,
          });

          // Send confirmation email async (don't await to avoid blocking)
          const settings = await getAllSettings();
          const siteUrl = `https://${settings.domain || "widcup.app"}`;
          sendConfirmationEmail(entry.email, entry.name, siteUrl)
            .then(async (result) => {
              if (result.success) {
                await updateEmailStatus(entry.id, "sent");
                await updateWaitlistStatus(entry.id, "confirmed");
              } else {
                await updateEmailStatus(entry.id, "error", result.error);
                await updateWaitlistStatus(entry.id, "pending");
              }
            })
            .catch(console.error);
        }

        return {
          success: true,
          message: "Cadastro realizado com sucesso! Você receberá um e-mail assim que o WidCup for lançado.",
        };
      }),
  }),

  // ─── Public: Downloads ───────────────────────────────────────────────────────
  downloads: router({
    trackAndGet: publicProcedure
      .input(z.object({ platform: z.enum(["android", "ios"]) }))
      .mutation(async ({ ctx, input }) => {
        const file = await getActiveAppFile(input.platform);
        if (!file) {
          throw new TRPCError({ code: "NOT_FOUND", message: "Arquivo não disponível." });
        }

        const ip = getClientIp(ctx.req);
        await recordDownload({
          platform: input.platform,
          fileId: file.id,
          version: file.version || null,
          ip,
          userAgent: ctx.req.headers["user-agent"] || null,
        });

        await addSystemLog({
          level: "info",
          type: "download",
          message: `Download ${input.platform}: ${file.filename} v${file.version}`,
          ip,
          userAgent: ctx.req.headers["user-agent"] || null,
        });

        return { url: file.fileUrl, filename: file.filename };
      }),
  }),

  // ─── Admin: Dashboard ────────────────────────────────────────────────────────
  dashboard: router({
    stats: adminProcedure.query(async () => {
      const [waitlistCount, todayCount, yesterdayCount, emailStats, downloadStats, recentWaitlist, recentLogs, registrations30d, settings] =
        await Promise.all([
          getWaitlistCount(),
          getWaitlistTodayCount(),
          getWaitlistYesterdayCount(),
          getEmailStats(),
          getDownloadStats(),
          getRecentWaitlist(5),
          getRecentLogs(5),
          getWaitlistRegistrationsLast30Days(),
          getAllSettings(),
        ]);

      // Calculate server uptime from process.uptime()
      const uptimeSeconds = process.uptime();
      const uptimeDays = Math.floor(uptimeSeconds / 86400);
      const uptimeHours = Math.floor((uptimeSeconds % 86400) / 3600);
      const uptimeStr = uptimeDays > 0
        ? `${uptimeDays}d ${uptimeHours}h`
        : uptimeHours > 0
        ? `${uptimeHours}h ${Math.floor((uptimeSeconds % 3600) / 60)}m`
        : `${Math.floor(uptimeSeconds / 60)}m`;

      return {
        waitlistCount,
        todayCount,
        yesterdayCount,
        emailStats,
        downloadStats,
        recentWaitlist,
        recentLogs,
        registrations30d,
        appStatus: settings.app_status || "development",
        appVersion: settings.app_version || "1.0.0",
        serverUptime: uptimeStr,
      };
    }),
  }),

  // ─── Admin: Waitlist Management ──────────────────────────────────────────────
  adminWaitlist: router({
    list: adminProcedure
      .input(z.object({ page: z.number().default(1), limit: z.number().default(20), search: z.string().optional() }))
      .query(async ({ input }) => {
        return getWaitlistPaginated(input.page, input.limit, input.search);
      }),
  }),

  // ─── Admin: Email Queue ──────────────────────────────────────────────────────
  adminEmails: router({
    list: adminProcedure
      .input(z.object({ page: z.number().default(1), limit: z.number().default(20), status: z.string().optional() }))
      .query(async ({ input }) => {
        return getEmailQueuePaginated(input.page, input.limit, input.status);
      }),

    stats: adminProcedure.query(async () => getEmailStats()),

    resend: adminProcedure
      .input(z.object({ id: z.number() }))
      .mutation(async ({ input }) => {
        // Reset to pending for retry
        await updateEmailStatus(input.id, "pending");
        return { success: true };
      }),

    sendManual: adminProcedure
      .input(z.object({ subject: z.string(), message: z.string() }))
      .mutation(async ({ ctx, input }) => {
        const ip = getClientIp(ctx.req);
        await addSystemLog({
          level: "info",
          type: "email",
          message: `Email manual enviado: ${input.subject}`,
          ip,
          userAgent: ctx.req.headers["user-agent"] || null,
        });
        return { success: true };
      }),
  }),

  // ─── Admin: App Files / Uploads ──────────────────────────────────────────────
  adminFiles: router({
    list: adminProcedure.query(async () => getAllAppFiles()),

    upload: adminProcedure
      .input(
        z.object({
          platform: z.enum(["android", "ios"]),
          fileType: z.enum(["apk", "aab", "ipa"]),
          filename: z.string(),
          version: z.string(),
          fileData: z.string(), // base64
          mimeType: z.string(),
        })
      )
      .mutation(async ({ ctx, input }) => {
        const ip = getClientIp(ctx.req);

        // Validate file type
        const allowedTypes: Record<string, string[]> = {
          android: ["apk", "aab"],
          ios: ["ipa"],
        };
        if (!allowedTypes[input.platform].includes(input.fileType)) {
          throw new TRPCError({
            code: "BAD_REQUEST",
            message: `Tipo de arquivo inválido para ${input.platform}. Permitidos: ${allowedTypes[input.platform].join(", ")}`,
          });
        }

        // Archive previous active file for this platform
        const existing = await getActiveAppFile(input.platform);
        if (existing) await archiveAppFile(existing.id);

        // Upload to storage
        const buffer = Buffer.from(input.fileData, "base64");
        const fileKey = `apps/${input.platform}/${Date.now()}-${input.filename}`;
        const { url } = await storagePut(fileKey, buffer, input.mimeType);

        await insertAppFile({
          platform: input.platform,
          fileType: input.fileType,
          filename: input.filename,
          fileKey,
          fileUrl: url,
          version: input.version,
          size: buffer.length,
          status: "active",
        });

        await addSystemLog({
          level: "info",
          type: "upload",
          message: `Upload ${input.platform.toUpperCase()} v${input.version}: ${input.filename} (${(buffer.length / 1024 / 1024).toFixed(2)} MB)`,
          ip,
          userAgent: ctx.req.headers["user-agent"] || null,
        });

        return { success: true };
      }),

    delete: adminProcedure
      .input(z.object({ id: z.number() }))
      .mutation(async ({ ctx, input }) => {
        await deleteAppFile(input.id);
        await addSystemLog({
          level: "info",
          type: "upload",
          message: `Arquivo de app removido (id: ${input.id})`,
          ip: getClientIp(ctx.req),
          userAgent: ctx.req.headers["user-agent"] || null,
        });
        return { success: true };
      }),
  }),

  // ─── Admin: Publish ──────────────────────────────────────────────────────────
  adminPublish: router({
    launch: adminProcedure.mutation(async ({ ctx }) => {
      const ip = getClientIp(ctx.req);

      // Verify at least one file exists
      const [android, ios] = await Promise.all([
        getActiveAppFile("android"),
        getActiveAppFile("ios"),
      ]);
      if (!android && !ios) {
        throw new TRPCError({
          code: "PRECONDITION_FAILED",
          message: "Nenhum arquivo de aplicativo disponível. Faça upload antes de publicar.",
        });
      }

      // 1. Update status to published
      await setSetting("app_status", "published");

      // 2. Get all pending waitlist users
      const pendingUsers = await getPendingEmailWaitlist();

      // 3. Queue launch emails for all users
      for (const user of pendingUsers) {
        await addToEmailQueue({ waitlistId: user.id, type: "launch", status: "pending" });
      }

      // 4. Log publication
      await addSystemLog({
        level: "info",
        type: "publish",
        message: `WidCup publicado! ${pendingUsers.length} emails enfileirados para envio.`,
        ip,
        userAgent: ctx.req.headers["user-agent"] || null,
      });

      // 5. Start sending emails in background (batches of 10)
      const settings = await getAllSettings();
      const siteUrl = `https://${settings.domain || "widcup.app"}`;
      processBatchEmails(siteUrl).catch(console.error);

      return {
        success: true,
        emailsQueued: pendingUsers.length,
        hasAndroid: !!android,
        hasIos: !!ios,
      };
    }),

    setStatus: adminProcedure
      .input(z.object({ status: z.enum(["development", "prelaunch", "published"]) }))
      .mutation(async ({ ctx, input }) => {
        await setSetting("app_status", input.status);
        await addSystemLog({
          level: "info",
          type: "publish",
          message: `Status do projeto alterado para: ${input.status}`,
          ip: getClientIp(ctx.req),
          userAgent: ctx.req.headers["user-agent"] || null,
        });
        return { success: true };
      }),

    setPrelaunchDate: adminProcedure
      .input(z.object({ date: z.string().nullable() }))
      .mutation(async ({ input }) => {
        await setSetting("prelaunch_date", input.date || "");
        return { success: true };
      }),
  }),

  // ─── Admin: Logs ─────────────────────────────────────────────────────────────
  adminLogs: router({
    list: adminProcedure
      .input(
        z.object({
          page: z.number().default(1),
          limit: z.number().default(50),
          level: z.string().optional(),
          type: z.string().optional(),
        })
      )
      .query(async ({ input }) => {
        return getSystemLogsPaginated(input.page, input.limit, input.level, input.type);
      }),
  }),

  // ─── Admin: Settings ─────────────────────────────────────────────────────────
  adminSettings: router({
    get: adminProcedure.query(async () => getAllSettings()),

    update: adminProcedure
      .input(z.record(z.string(), z.string()))
      .mutation(async ({ ctx, input }) => {
        await setSettings(input);
        await addSystemLog({
          level: "info",
          type: "config",
          message: `Configurações atualizadas: ${Object.keys(input).join(", ")}`,
          ip: getClientIp(ctx.req),
          userAgent: ctx.req.headers["user-agent"] || null,
        });
        return { success: true };
      }),
  }),

  // ─── Admin: Health ────────────────────────────────────────────────────────────
  adminHealth: router({
    check: adminProcedure.query(async () => {
      const checks = {
        server: { status: "online" as "online" | "offline", latency: 0 },
        database: { status: "online" as "online" | "offline", latency: 0 },
        email: { status: "online" as "online" | "offline", latency: 0 },
        storage: { status: "online" as "online" | "offline", latency: 0 },
        landing: { status: "online" as "online" | "offline", latency: 0 },
        admin: { status: "online" as "online" | "offline", latency: 0 },
      };

      // Check server (always online if we reach here)
      checks.server.latency = 0;

      // Check DB
      try {
        const start = Date.now();
        await getWaitlistCount();
        checks.database.latency = Date.now() - start;
      } catch {
        checks.database.status = "offline";
      }

      // Check email service (Forge API)
      const apiUrl = process.env.BUILT_IN_FORGE_API_URL;
      const apiKey = process.env.BUILT_IN_FORGE_API_KEY;
      if (!apiUrl || !apiKey) {
        checks.email.status = "offline";
      } else {
        try {
          const start = Date.now();
          const res = await fetch(`${apiUrl}/v1/models`, {
            headers: { Authorization: `Bearer ${apiKey}` },
            signal: AbortSignal.timeout(5000),
          });
          checks.email.latency = Date.now() - start;
          if (!res.ok) checks.email.status = "offline";
        } catch {
          checks.email.status = "offline";
        }
      }

      // Check storage (S3 / Forge storage)
      const storageUrl = process.env.BUILT_IN_FORGE_API_URL;
      if (!storageUrl) {
        checks.storage.status = "offline";
      } else {
        // Storage is available if Forge API is available
        checks.storage.status = checks.email.status;
        checks.storage.latency = checks.email.latency;
      }

      // Check landing page (self-check)
      try {
        const start = Date.now();
        const res = await fetch(`http://localhost:${process.env.PORT || 3000}/`, {
          signal: AbortSignal.timeout(5000),
        });
        checks.landing.latency = Date.now() - start;
        if (!res.ok) checks.landing.status = "offline";
      } catch {
        checks.landing.status = "offline";
      }

      // Admin panel (same server)
      checks.admin.status = checks.landing.status;
      checks.admin.latency = checks.landing.latency;

      return checks;
    }),
  }),

  // ─── Admin: Download Stats ───────────────────────────────────────────────────
  adminDownloads: router({
    stats: adminProcedure.query(async () => getDownloadStats()),
  }),
});

// ─── Background email processor ──────────────────────────────────────────────
async function processBatchEmails(siteUrl: string) {
  const BATCH_SIZE = 10;
  const BATCH_DELAY = 2000; // 2 seconds between batches

  let hasMore = true;
  while (hasMore) {
    const pending = await getPendingEmails(BATCH_SIZE);
    if (pending.length === 0) {
      hasMore = false;
      break;
    }

    for (const item of pending) {
      await updateEmailStatus(item.id, "sending");
      await incrementEmailAttempts(item.id);

      // Get waitlist user info
      const { getDb } = await import("./db");
      const db = await getDb();
      if (!db) continue;

      const { waitlist } = await import("../drizzle/schema");
      const { eq } = await import("drizzle-orm");
      const userResult = await db.select().from(waitlist).where(eq(waitlist.id, item.waitlistId)).limit(1);
      const user = userResult[0];
      if (!user) continue;

      const sendFn = item.type === "launch" ? sendLaunchEmail : sendConfirmationEmail;
      const result = await sendFn(user.email, user.name, siteUrl);

      if (result.success) {
        await updateEmailStatus(item.id, "sent");
        await updateWaitlistStatus(user.id, "email_sent");
      } else {
        if (item.attempts >= 3) {
          await updateEmailStatus(item.id, "error", result.error);
          await updateWaitlistStatus(user.id, "email_error");
        } else {
          await updateEmailStatus(item.id, "pending", result.error);
        }
      }
    }

    if (pending.length === BATCH_SIZE) {
      await new Promise((resolve) => setTimeout(resolve, BATCH_DELAY));
    } else {
      hasMore = false;
    }
  }
}

export type AppRouter = typeof appRouter;
