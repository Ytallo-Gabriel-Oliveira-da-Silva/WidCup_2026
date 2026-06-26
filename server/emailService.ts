/**
 * WidCup Email Service
 * Handles sending transactional emails using the built-in Forge API.
 * Architecture is provider-agnostic — swap the sendEmail() implementation to change providers.
 */

import { getAllSettings } from "./db";

interface EmailPayload {
  to: string;
  toName: string;
  subject: string;
  html: string;
}

/**
 * Core send function — uses built-in Forge API for email delivery.
 */
export async function sendEmail(payload: EmailPayload): Promise<{ success: boolean; error?: string }> {
  try {
    const settings = await getAllSettings();
    const fromName = settings.email_from_name || "WidCup 2026";
    const fromAddress = settings.email_from_address || "noreply@widcup.app";

    const apiUrl = process.env.BUILT_IN_FORGE_API_URL;
    const apiKey = process.env.BUILT_IN_FORGE_API_KEY;

    if (!apiUrl || !apiKey) {
      console.warn("[Email] Forge API not configured, skipping email send");
      return { success: false, error: "Email service not configured" };
    }

    const response = await fetch(`${apiUrl}/v1/email/send`, {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        Authorization: `Bearer ${apiKey}`,
      },
      body: JSON.stringify({
        from: `${fromName} <${fromAddress}>`,
        to: `${payload.toName} <${payload.to}>`,
        subject: payload.subject,
        html: payload.html,
      }),
    });

    if (!response.ok) {
      const errorText = await response.text();
      return { success: false, error: `HTTP ${response.status}: ${errorText}` };
    }

    return { success: true };
  } catch (err: unknown) {
    const message = err instanceof Error ? err.message : String(err);
    return { success: false, error: message };
  }
}

/**
 * Generate the HTML email template for WidCup.
 */
function buildEmailTemplate(content: {
  title: string;
  greeting: string;
  body: string;
  ctaText?: string;
  ctaUrl?: string;
  footerNote?: string;
}): string {
  const cta = content.ctaText && content.ctaUrl
    ? `
      <div style="text-align:center;margin:32px 0;">
        <a href="${content.ctaUrl}" style="background:#22c55e;color:#000;font-weight:700;font-size:16px;padding:14px 32px;border-radius:8px;text-decoration:none;display:inline-block;">
          ${content.ctaText}
        </a>
      </div>`
    : "";

  return `<!DOCTYPE html>
<html lang="pt-BR">
<head>
  <meta charset="UTF-8"/>
  <meta name="viewport" content="width=device-width,initial-scale=1.0"/>
  <title>${content.title}</title>
</head>
<body style="margin:0;padding:0;background:#0a0a0a;font-family:-apple-system,BlinkMacSystemFont,'Segoe UI',Roboto,sans-serif;">
  <table width="100%" cellpadding="0" cellspacing="0" style="background:#0a0a0a;padding:40px 20px;">
    <tr>
      <td align="center">
        <table width="600" cellpadding="0" cellspacing="0" style="max-width:600px;width:100%;background:#111111;border-radius:16px;overflow:hidden;border:1px solid #1f1f1f;">
          <!-- Header -->
          <tr>
            <td style="background:linear-gradient(135deg,#0d1f0d 0%,#111111 100%);padding:32px;text-align:center;border-bottom:1px solid #1f1f1f;">
              <div style="font-size:28px;font-weight:900;color:#22c55e;letter-spacing:-1px;">🏆 WIDCUP <span style="color:#ffffff;">2026</span></div>
              <div style="color:#6b7280;font-size:13px;margin-top:4px;">A Copa do Mundo na palma da sua mão</div>
            </td>
          </tr>
          <!-- Body -->
          <tr>
            <td style="padding:40px 32px;">
              <h1 style="color:#ffffff;font-size:24px;font-weight:700;margin:0 0 8px 0;">${content.title}</h1>
              <p style="color:#9ca3af;font-size:16px;line-height:1.6;margin:0 0 24px 0;">${content.greeting}</p>
              <div style="color:#d1d5db;font-size:15px;line-height:1.7;">${content.body}</div>
              ${cta}
            </td>
          </tr>
          <!-- Footer -->
          <tr>
            <td style="background:#0d0d0d;padding:24px 32px;border-top:1px solid #1f1f1f;text-align:center;">
              ${content.footerNote ? `<p style="color:#6b7280;font-size:13px;margin:0 0 8px 0;">${content.footerNote}</p>` : ""}
              <p style="color:#4b5563;font-size:12px;margin:0;">
                © ${new Date().getFullYear()} WidCup 2026. Todos os direitos reservados.<br/>
                Feito com ❤️ por Ytallo Gabriel
              </p>
            </td>
          </tr>
        </table>
      </td>
    </tr>
  </table>
</body>
</html>`;
}

/**
 * Send confirmation email after waitlist registration.
 */
export async function sendConfirmationEmail(to: string, name: string, siteUrl: string) {
  const html = buildEmailTemplate({
    title: "Cadastro confirmado! ✅",
    greeting: `Olá, ${name}!`,
    body: `
      <p>Seu cadastro na <strong style="color:#22c55e;">Lista de Espera do WidCup 2026</strong> foi realizado com sucesso!</p>
      <p>Você será um dos primeiros a saber quando o aplicativo for lançado. Assim que estiver disponível, enviaremos um e-mail com o link para download.</p>
      <p>Obrigado por fazer parte desta jornada. 🏆</p>
    `,
    ctaText: "Visitar o site oficial",
    ctaUrl: siteUrl,
    footerNote: "Você está recebendo este e-mail porque se cadastrou na lista de espera do WidCup 2026.",
  });

  return sendEmail({
    to,
    toName: name,
    subject: "✅ Cadastro confirmado na Lista de Espera do WidCup 2026",
    html,
  });
}

/**
 * Send launch notification email.
 */
export async function sendLaunchEmail(to: string, name: string, siteUrl: string) {
  const html = buildEmailTemplate({
    title: "O WidCup 2026 foi lançado! 🚀",
    greeting: `Olá, ${name}!`,
    body: `
      <p>A espera acabou! O <strong style="color:#22c55e;">WidCup 2026</strong> já está disponível para download.</p>
      <p>Muito obrigado por participar da nossa Lista de Espera. Agora você já pode baixar o aplicativo e acompanhar todos os jogos da Copa do Mundo 2026 em tempo real.</p>
      <p>Esperamos que você aproveite cada momento desta experiência. ⚽🏆</p>
    `,
    ctaText: "🏆 Baixar o WidCup 2026",
    ctaUrl: `${siteUrl}#download`,
    footerNote: "Você está recebendo este e-mail porque se cadastrou na lista de espera do WidCup 2026.",
  });

  return sendEmail({
    to,
    toName: name,
    subject: "🏆 O WidCup 2026 foi lançado! Baixe agora.",
    html,
  });
}
