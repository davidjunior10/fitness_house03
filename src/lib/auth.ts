import "server-only";
import { betterAuth } from "better-auth";
import { APIError, createAuthMiddleware } from "better-auth/api";
import { pool, q } from "./db";
import { configurado, SITE } from "./ambiente";
import { dentroDoLimite } from "./limite";
import { emailAtivo, enviarEmail } from "./email";

// em modo vitrine ninguém entra: o segredo é aleatório e a rota de autenticação está fechada
const secret = configurado ? process.env.BETTER_AUTH_SECRET : crypto.randomUUID() + crypto.randomUUID();

export const auth = betterAuth({
  secret, baseURL: SITE, database: pool, telemetry: { enabled: false },
  user: {
    deleteUser: { enabled: true, beforeDelete: async (user) => {
      const [x] = await q<{ ultimo: boolean }>`select role='admin' and (select count(*) from "user" where role='admin')=1 ultimo from "user" where id=${user.id}`;
      if (x?.ultimo) throw new APIError("BAD_REQUEST", { code: "ULTIMO_ADMIN", message: "És a única conta de administração." });
      // as encomendas ficam para a contabilidade, sem contactos
      await q`update orders set phone='', note=null where user_id=${user.id}`;
    } },
    additionalFields: { role: { type: "string", input: false, defaultValue: "membro", required: false } } },
  session: { expiresIn: 60 * 60 * 24 * 14, updateAge: 60 * 60 * 24 },
  emailAndPassword: {
    enabled: true, minPasswordLength: 10, maxPasswordLength: 128,
    requireEmailVerification: emailAtivo(),
    revokeSessionsOnPasswordReset: true, resetPasswordTokenExpiresIn: 30 * 60,
    sendResetPassword: async ({ user, url }) => { await enviarEmail(user.email, "Repor a palavra-passe", `Olá ${user.name},\n\nAbre este endereço nos próximos 30 minutos para escolheres uma nova palavra-passe:\n${url}\n\nSe não foste tu, ignora esta mensagem.`); },
  },
  emailVerification: {
    sendOnSignUp: emailAtivo(), autoSignInAfterVerification: true,
    sendVerificationEmail: async ({ user, url }) => { await enviarEmail(user.email, "Confirma o teu email", `Olá ${user.name},\n\nConfirma a tua conta Fitness House:\n${url}`); },
  },
  rateLimit: {
    enabled: true, storage: "database", window: 60, max: 60,
    customRules: { "/sign-in/email": { window: 300, max: 15 }, "/sign-up/email": { window: 3600, max: 10 }, "/request-password-reset": { window: 3600, max: 5 }, "/reset-password": { window: 3600, max: 10 }, "/delete-user": { window: 900, max: 5 }, "/change-password": { window: 900, max: 5 } },
  },
  advanced: { cookiePrefix: "fh", ipAddress: { ipAddressHeaders: ["x-forwarded-for"] } },
  hooks: {
    // limite também por conta, para travar tentativas distribuídas por vários IP
    before: createAuthMiddleware(async (ctx) => {
      if (ctx.path !== "/sign-in/email" && ctx.path !== "/request-password-reset") return;
      const email = String(ctx.body?.email ?? "").toLowerCase().slice(0, 254);
      if (!(await dentroDoLimite(`conta:${ctx.path}:${email}`, 10, 900))) throw new APIError("TOO_MANY_REQUESTS", { message: "Muitas tentativas. Espera 15 minutos." });
    }),
  },
  databaseHooks: { session: { create: { after: async (s) => { await q`delete from "session" where "userId"=${s.userId} and "expiresAt" < now()`; } } } },
});
