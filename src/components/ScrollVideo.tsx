"use client";
import { useEffect, useRef, useState } from "react";
import Link from "next/link";
import { ArrowRight, MapPin } from "lucide-react";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";

// O vídeo tem 8 s: levanta a barra (0 a 2,6 s) e segura-a em cima. Metade do scroll é o levantamento.
const FIM = 6.9;
const tempo = (p: number) => (p < 0.5 ? (p / 0.5) * 2.6 : 2.6 + ((p - 0.5) / 0.5) * (FIM - 2.6));
const BANDAS: [number, number][] = [[0, 0.22], [0.25, 0.47], [0.5, 0.72], [0.75, 1]];
const suave = (p: number, a: number, b: number) => { const t = Math.min(1, Math.max(0, (p - a) / (b - a))); return t * t * (3 - 2 * t); };

export function ScrollVideo() {
  const raiz = useRef<HTMLElement>(null), video = useRef<HTMLVideoElement>(null), quadro = useRef<HTMLDivElement>(null);
  const [parado, setParado] = useState(false);

  useEffect(() => {
    const mm = matchMedia("(prefers-reduced-motion: reduce)");
    const ver = () => setParado(mm.matches);
    ver(); mm.addEventListener("change", ver);
    return () => mm.removeEventListener("change", ver);
  }, []);

  useEffect(() => {
    if (parado) return;
    const el = raiz.current!, v = video.current!, bandas = [...el.querySelectorAll<HTMLElement>(".banda")], discos = [...el.querySelectorAll<SVGElement>(".carga .disco")];
    gsap.registerPlugin(ScrollTrigger);
    let alvo = 0, atual = 0, ocupado = false, pendente: number | null = null, url = "", vivo = true, ultimo = -1;
    const cache = bandas.map(() => -1);

    // um seek de cada vez; fica só o pedido mais recente
    const procurar = (t: number) => {
      if (!v.duration) return;
      if (ocupado) { pendente = t; return; }
      if (Math.abs(v.currentTime - t) < 0.015) return;
      ocupado = true; v.currentTime = t;
    };
    const livre = () => { ocupado = false; if (pendente !== null) { const t = pendente; pendente = null; procurar(t); } };
    const falhou = () => { ocupado = false; pendente = null; el.classList.remove("video-pronto"); };
    v.addEventListener("seeked", livre); v.addEventListener("error", falhou);

    const pintar = (p: number) => {
      if (Math.abs(p - ultimo) < 0.0004) return; ultimo = p;
      procurar(tempo(p));
      quadro.current!.style.setProperty("--foco", `${55 + 8 * suave(p, 0.04, 0.2) - 57 * suave(p, 0.17, 0.38)}%`);
      bandas.forEach((b, i) => {
        const [a, z] = BANDAS[i], f = 0.025;
        const o = (i === 0 ? 1 : suave(p, a, a + f)) * (i === bandas.length - 1 ? 1 : 1 - suave(p, z - f, z));
        if (Math.abs(o - cache[i]) < 0.008 && o !== 0 && o !== 1) return;
        if (o === cache[i]) return; cache[i] = o;
        b.style.opacity = String(o); b.style.visibility = o > 0.02 ? "visible" : "hidden";
        // o texto sobe com a barra
        b.style.transform = i === 0 ? "" : `translateY(${(1 - suave(p, a, a + 0.05)) * 48}px)`;
      });
      discos.forEach((d, i) => { const on = p >= 0.08 + i * 0.2; const s = on ? "1" : "0"; if (d.style.opacity !== s) { d.style.opacity = s; d.style.transform = on ? "none" : "translateX(26px)"; } });
    };
    const passo = (_: number, dt: number) => {
      atual += (alvo - atual) * (1 - Math.pow(0.84, Math.min(100, dt) / 16.667));
      if (Math.abs(alvo - atual) < 0.0005) { atual = alvo; gsap.ticker.remove(passo); ativo = false; }
      pintar(atual);
    };
    let ativo = false;
    const acordar = () => { if (!ativo) { ativo = true; gsap.ticker.add(passo); } };
    const st = ScrollTrigger.create({ trigger: el, start: "top top", end: "bottom bottom", onUpdate: (s) => { alvo = s.progress; acordar(); }, onRefresh: (s) => { alvo = s.progress; acordar(); } });

    // vídeo pedido só depois da primeira pintura; em poupança de dados ou 2G fica a imagem
    const rede = (navigator as { connection?: { saveData?: boolean; effectiveType?: string } }).connection;
    const n = navigator as Navigator & { deviceMemory?: number }, modesto = (n.hardwareConcurrency ?? 8) <= 4 || (n.deviceMemory ?? 8) <= 3;
    const ctrl = new AbortController();
    const carregar = async () => {
      if (rede?.saveData || /2g/.test(rede?.effectiveType ?? "")) return;
      // ao alto, o vídeo original; deitado, a versão prolongada para os lados
      const largo = innerWidth > innerHeight, leve = Math.min(innerWidth, innerHeight) < 561 || (modesto && matchMedia("(pointer: coarse)").matches);
      const ficheiro = largo ? (leve ? "/video/largo-m.mp4" : "/video/largo.mp4") : innerWidth < 901 || leve ? "/video/scroll-540.mp4" : "/video/scroll.mp4";
      quadro.current!.style.setProperty("--fx", largo ? "78%" : "50%");
      let vigia = setTimeout(() => ctrl.abort(), 25000);
      try {
        const r = await fetch(ficheiro, { signal: ctrl.signal, priority: "low" } as RequestInit);
        if (!r.ok || !r.body) throw new Error("video");
        const partes: BlobPart[] = [], leitor = r.body.getReader();
        for (;;) { const { done, value } = await leitor.read(); if (done) break; clearTimeout(vigia); vigia = setTimeout(() => ctrl.abort(), 25000); partes.push(value as BlobPart); }
        clearTimeout(vigia); if (!vivo) return;
        url = URL.createObjectURL(new Blob(partes, { type: "video/mp4" }));
        v.addEventListener("loadeddata", () => {
          ultimo = -1; acordar();
          // o iOS só desenha frames depois de uma reprodução; se recusar, o seek continua a funcionar
          v.play().then(() => v.pause()).catch(() => {}).finally(() => { if (vivo) { el.classList.add("video-pronto"); ultimo = -1; acordar(); } });
        }, { once: true });
        v.src = url; v.load();
      } catch { clearTimeout(vigia); /* fica a imagem; o texto e a página funcionam na mesma */ }
    };
    const ocioso = "requestIdleCallback" in window ? requestIdleCallback(carregar, { timeout: 2500 }) : (setTimeout(carregar, 600) as unknown as number);
    return () => { vivo = false; ctrl.abort(); st.kill(); gsap.ticker.remove(passo); v.removeEventListener("seeked", livre); v.removeEventListener("error", falhou); if ("cancelIdleCallback" in window) cancelIdleCallback(ocioso); v.removeAttribute("src"); v.load(); if (url) URL.revokeObjectURL(url); el.classList.remove("video-pronto"); bandas.forEach((b) => b.removeAttribute("style")); };
  }, [parado]);

  const ALT = [44, 64, 84, 104, 124];
  const n = parado ? "final" : "poster";
  return (
    <section ref={raiz} className={`cine ${parado ? "parado" : ""}`} aria-label="Apresentação">
      <div className="cine-palco">
        <div ref={quadro} className="cine-quadro viva" aria-hidden="true">
          <picture>
            <source media="(orientation: landscape)" srcSet={`/video/largo-${n}.webp`} width={1330} height={1280} />
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img src={`/video/${n}.webp`} srcSet={`/video/${n}-540.webp 540w, /video/${n}.webp 720w`} sizes="65vw" alt="" fetchPriority="high" width={720} height={1280} />
          </picture>
          <video ref={video} muted playsInline preload="none" tabIndex={-1} disablePictureInPicture />
        </div>
        <div className="cine-veu" />
        <div className="banda">
          <h1 className="t1">Onde o treino encontra a <span className="text-viva">transformação.</span></h1>
          <p className="corpo">Fitness House, no Huambo e na Caála. Musculação, aeróbica, funcional, boxe e artes marciais.</p>
          <div className="mt-1 flex flex-wrap items-center gap-x-5 gap-y-3"><Link href="/planos" className="btn btn-fh">Ver planos e preços<ArrowRight size={17} aria-hidden /></Link><Link href="/contacto" className="group flex min-h-12 items-center gap-3"><span className="redondo group-hover:bg-fh"><MapPin size={19} aria-hidden /></span><span className="leading-tight"><strong className="block font-semibold">Onde estamos</strong><span className="text-sm text-prata">Huambo e Caála</span></span></Link></div>
        </div>
        <div className="banda"><p className="t1">Agarra a <span className="text-viva">barra.</span></p><p className="corpo">Começas com o peso que consegues. A equipa está ao teu lado.</p></div>
        <div className="banda"><p className="t1">Levanta <span className="text-viva">mais.</span></p><p className="corpo">Regista o treino, o peso e as refeições. Vês a mudança em números.</p></div>
        <div className="banda"><p className="t1">Desistir <span className="text-viva">nunca!</span></p><p className="corpo">A semana tem cinco desafios. O primeiro é aparecer.</p><div className="mt-1 flex flex-wrap gap-3"><Link href="/registar" className="btn btn-fh">Criar a minha conta<ArrowRight size={17} aria-hidden /></Link><Link href="/planos" className="btn btn-linha">Escolher plano</Link></div></div>
        <svg className="carga" viewBox="0 0 240 130" aria-hidden="true">
          <rect y="59" width="240" height="11" rx="2" fill="#8c95a2" />
          {ALT.map((h, i) => <rect key={i} className="disco" x={14 + i * 43} y={64.5 - h / 2} width="30" height={h} rx="3" fill="#d50f18" style={{ opacity: 0, transform: "translateX(26px)" }} />)}
        </svg>
      </div>
    </section>
  );
}
