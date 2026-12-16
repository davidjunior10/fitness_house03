import { existsSync } from "node:fs";
for (const f of [".env.local", ".env"]) if (existsSync(f)) process.loadEnvFile(f);
if (!process.env.DATABASE_URL) { console.error("Falta DATABASE_URL. Copia .env.example para .env.local."); process.exit(1); }
// Fora de 127.0.0.1 a ligação é sempre cifrada e o certificado verificado.
const local = /@(localhost|127\.0\.0\.1)[:/]/.test(process.env.DATABASE_URL), ca = process.env.DATABASE_CA_CERT;
export const ligacao = { connectionString: local ? process.env.DATABASE_URL : process.env.DATABASE_URL_UNPOOLED || process.env.DATABASE_URL, ssl: local ? false : { rejectUnauthorized: true, ...(ca ? { ca: ca.replace(/\\n/g, "\n") } : {}) } };
