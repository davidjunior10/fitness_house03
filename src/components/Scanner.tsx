"use client";
import { useCallback, useEffect, useRef, useState } from "react";
import { Camera, ImageUp, RefreshCw, RotateCcw } from "lucide-react";
import type { Alimento } from "@/lib/nutricao";
import { reduzir } from "./Cliente";
import { chave, Editor, type Linha } from "./Editor";
type Item = { nome: string; gramas: number; min: number; max: number; confianca: string; candidatos: (Alimento & { certo?: boolean })[] };
const ERRO: Record<string, string> = { NotAllowedError: "Não temos autorização para usar a câmara. Autoriza-a nas definições do browser ou escolhe uma fotografia.", NotFoundError: "Não encontrámos nenhuma câmara neste dispositivo. Escolhe uma fotografia.", NotReadableError: "A câmara está a ser usada por outra aplicação. Fecha-a e tenta de novo." };
export function Scanner({ ativo, consentiu, hoje, refeicoes }: { ativo: boolean; consentiu: boolean; hoje: string; refeicoes: [string, string][] }) {
  const video = useRef<HTMLVideoElement>(null), corrente = useRef<MediaStream | null>(null), pedido = useRef<AbortController | null>(null), vivo = useRef(true);
  const [fase, setFase] = useState<"inicio" | "camara" | "foto" | "analise" | "rever" | "feito">("inicio"), [frente, setFrente] = useState(false), [foto, setFoto] = useState<File | null>(null), [url, setUrl] = useState(""), [erro, setErro] = useState(""), [nota, setNota] = useState(""), [linhas, setLinhas] = useState<Linha[]>([]), [aceita, setAceita] = useState(consentiu), [abrir, setAbrir] = useState(false);
  const desligar = useCallback(() => { corrente.current?.getTracks().forEach((t) => t.stop()); corrente.current = null; }, []);
  useEffect(() => { vivo.current = true; return () => { vivo.current = false; desligar(); pedido.current?.abort(); }; }, [desligar]);
  useEffect(() => { if (!foto) return setUrl(""); const u = URL.createObjectURL(foto); setUrl(u); return () => URL.revokeObjectURL(u); }, [foto]);
  useEffect(() => { if (fase === "camara" && video.current && corrente.current) { video.current.srcObject = corrente.current; video.current.play().catch(() => {}); } }, [fase, frente, abrir]);
  async function camara(f = frente) {
    setErro(""); desligar();
    if (!navigator.mediaDevices?.getUserMedia) return setErro("Este browser não dá acesso à câmara. Escolhe uma fotografia.");
    setAbrir(true);
    try {
      const s = await navigator.mediaDevices.getUserMedia({ video: { facingMode: { ideal: f ? "user" : "environment" }, width: { ideal: 1280 } }, audio: false });
      if (!vivo.current) return s.getTracks().forEach((t) => t.stop());
      corrente.current = s; setFrente(f); setFase("camara");
    } catch (e) { setFase("inicio"); setErro(ERRO[(e as Error).name] ?? "Não foi possível abrir a câmara. Escolhe uma fotografia."); }
    setAbrir(false);
  }
  function tirar() {
    const v = video.current; if (!v?.videoWidth) return; const c = document.createElement("canvas"); c.width = v.videoWidth; c.height = v.videoHeight; c.getContext("2d")!.drawImage(v, 0, 0);
    c.toBlob(async (b) => { if (!b) return setErro("Não foi possível tirar a fotografia. Tenta outra vez."); desligar(); setFoto(await reduzir(new File([b], "foto.jpg", { type: "image/jpeg" }))); setFase("foto"); }, "image/jpeg", 0.9);
  }
  async function escolher(e: React.ChangeEvent<HTMLInputElement>) {
    const f = e.target.files?.[0]; e.target.value = ""; if (!f) return; setErro("");
    if (!f.type.startsWith("image/")) return setErro("Escolhe uma imagem JPG, PNG ou WebP.");
    desligar(); const r = await reduzir(f); if (r.size > 4 * 1024 * 1024) return setErro("A imagem passa de 4 MB. Escolhe uma mais pequena."); setFoto(r); setFase("foto");
  }
  async function analisar() {
    if (!foto) return; if (!aceita) return setErro("Autoriza a análise para continuar, ou regista a refeição à mão.");
    setErro(""); setFase("analise"); pedido.current = new AbortController();
    try {
      const d = new FormData(); d.set("foto", foto); d.set("consentimento", "sim");
      const r = await fetch("/api/scanner", { method: "POST", body: d, signal: pedido.current.signal }), j = await r.json().catch(() => ({ erro: "Resposta inválida do servidor." }));
      if (!r.ok) { setErro(j.erro ?? "Não foi possível analisar."); return setFase("foto"); }
      setNota(j.incertezas ?? "");
      if (!j.itens.length) { setErro(j.incertezas); return setFase("foto"); }
      // só fica pré-escolhido com confiança alta ou média e correspondência completa; no resto a pessoa escolhe
      setLinhas((j.itens as Item[]).map((i) => ({ chave: chave(), nome: i.nome, food: i.confianca === "baixa" ? null : i.candidatos.find((c) => c.certo) ?? null, candidatos: i.candidatos, g: String(i.gramas), ia: true, min: i.min, max: i.max, confianca: i.confianca })));
      setFase("rever");
    } catch (e) { if ((e as Error).name !== "AbortError") setErro("Sem ligação ao servidor. Verifica a internet e tenta de novo."); if (vivo.current) setFase("foto"); }
  }
  const recomecar = () => { desligar(); setFoto(null); setLinhas([]); setErro(""); setNota(""); setFase("inicio"); };
  const Ficheiro = ({ t = "Escolher fotografia" }: { t?: string }) => <label className="btn btn-linha focus-within:outline-3 focus-within:outline-fh"><ImageUp size={19} aria-hidden />{t}<input type="file" accept="image/*" className="sr-only" onChange={escolher} /></label>;
  if (!ativo) return <div className="grid gap-6"><div className="painel"><h2 className="text-xl">O reconhecimento por fotografia ainda não está ativo.</h2><p className="mt-2 max-w-[60ch]">O ginásio ainda não ligou o serviço que identifica os alimentos. Podes registar a refeição já, com a pesquisa ou com os valores do rótulo.</p></div><div className="painel"><h2 className="mb-4 text-xl">Registar à mão</h2><Editor dia={hoje} hoje={hoje} refeicoes={refeicoes} /></div></div>;
  return (
    <div className="painel grid gap-5">
      <div aria-live="assertive">{erro && <p className="erro">{erro}</p>}</div>
      {fase === "inicio" && <><p className="max-w-[60ch]">Fotografa o prato de cima, com boa luz. Identificamos os alimentos, tu confirmas, e os nutrientes vêm da tabela oficial da USDA.</p><div className="flex flex-wrap gap-3"><button className="btn btn-fh" onClick={() => camara()} disabled={abrir}><Camera size={19} aria-hidden />{abrir ? "A abrir…" : "Abrir câmara"}</button><Ficheiro /></div></>}
      {fase === "camara" && <><video ref={video} playsInline muted className={`max-h-[65svh] w-full rounded bg-borracha object-contain ${frente ? "-scale-x-100" : ""}`} aria-label="Imagem da câmara" /><div className="flex flex-wrap gap-3"><button className="btn btn-fh" onClick={tirar}><Camera size={19} aria-hidden />Tirar fotografia</button><button className="btn btn-linha" onClick={() => camara(!frente)} disabled={abrir}><RefreshCw size={18} aria-hidden />{frente ? "Câmara de trás" : "Câmara da frente"}</button><button className="btn btn-linha" onClick={recomecar}>Cancelar</button></div></>}
      {(fase === "foto" || fase === "analise") && url && <>
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img src={url} alt="A tua fotografia" className="max-h-[55svh] w-full rounded bg-parede object-contain" />
        {!consentiu && <label className="flex items-start gap-3"><input type="checkbox" className="mt-1 size-5 shrink-0" checked={aceita} onChange={(e) => setAceita(e.target.checked)} /><span>Autorizo o envio desta e das próximas fotografias de refeições ao serviço de inteligência artificial da Anthropic, só para identificar os alimentos. Posso retirar a autorização nas Definições.</span></label>}
        <div className="flex flex-wrap gap-3"><button className="btn btn-fh" onClick={analisar} disabled={fase === "analise"} aria-busy={fase === "analise"}>{fase === "analise" ? "A analisar…" : "Analisar refeição"}</button>{fase === "foto" && <><button className="btn btn-linha" onClick={() => { setFoto(null); camara(); }}><RotateCcw size={18} aria-hidden />Repetir</button><Ficheiro t="Outra fotografia" /></>}{fase === "analise" && <button className="btn btn-linha" onClick={() => pedido.current?.abort()}>Parar</button>}</div></>}
      {fase === "rever" && <>
        <div className="flex flex-wrap items-start gap-4">{/* eslint-disable-next-line @next/next/no-img-element */}
          {url && <img src={url} alt="A tua fotografia" className="h-28 w-28 rounded object-cover" />}<div className="max-w-[55ch] flex-1"><h2 className="text-xl">Confirma o que está no prato</h2><p className="mt-1">As quantidades são estimativas feitas a partir de uma imagem. Corrige o que não estiver certo.</p>{nota && <p className="dica mt-2">{nota}</p>}</div></div>
        <Editor dia={hoje} hoje={hoje} refeicoes={refeicoes} iniciais={linhas} foto={foto} aoGuardar={() => { setFase("feito"); setFoto(null); }} /><div><button className="btn btn-linha btn-p" onClick={recomecar}>Começar de novo</button></div></>}
      {fase === "feito" && <div role="status"><h2 className="text-xl">Refeição guardada.</h2><p className="mt-1">Já está no teu diário de hoje.</p><div className="mt-4 flex flex-wrap gap-3"><a href="/app/diario" className="btn btn-fh">Ver o diário</a><button className="btn btn-linha" onClick={recomecar}>Outra refeição</button></div></div>}
    </div>
  );
}
