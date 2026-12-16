import { Titulo } from "@/components/App";
import { Scanner } from "@/components/Scanner";
import { q } from "@/lib/db";
import { REFEICOES } from "@/lib/nutricao";
import { scannerAtivo } from "@/lib/scanner";
import { exigirMembro } from "@/lib/sessao";
export const metadata = { title: "Scanner de refeições" };
export default async function P() {
  const { u, hoje } = await exigirMembro(), [c] = await q<{ ai_consent_at: Date | null }>`select ai_consent_at from profiles where user_id=${u.id}`;
  return <><Titulo texto="Os valores são estimativas para te orientares. Não servem para diagnóstico nem para controlar alergias.">Scanner de refeições</Titulo><Scanner ativo={scannerAtivo()} consentiu={!!c.ai_consent_at} hoje={hoje} refeicoes={Object.entries(REFEICOES)} /></>;
}
