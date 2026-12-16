import "server-only";
/** Endereço público do site. Na Vercel é conhecido sem configuração. */
const vercel = process.env.VERCEL_PROJECT_PRODUCTION_URL;
export const SITE = process.env.BETTER_AUTH_URL || (vercel ? `https://${vercel}` : "http://localhost:3000");
const FALTA = ["DATABASE_URL", "BETTER_AUTH_SECRET"].filter((k) => !process.env[k]);
/** Sem base de dados ou sem segredo das sessões o site fica em modo vitrine: mostra as páginas públicas com
 *  `vitrine.json` e diz que as contas e encomendas não estão ativas. Uma base configurada que falhe continua a dar erro. */
export const configurado = FALTA.length === 0;
if (!configurado && process.env.NEXT_PHASE !== "phase-production-build") console.warn(`[vitrine] Faltam variáveis: ${FALTA.join(", ")}. Contas e encomendas desligadas. Ver docs/PUBLICAR.md.`);
export const DESLIGADO = "Esta parte do site ainda não está ativa. Liga 924 391 615 ou passa pela receção.";
