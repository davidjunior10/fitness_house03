"use client";
import { useEffect, useRef, useState } from "react";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { ArrowLeft, ArrowRight } from "lucide-react";
import { DESFILE } from "@/lib/desfile";
/** Desfile de fotografias: fica preso ao ecrã e anda para o lado enquanto se desce a página.
 *  Sem JavaScript ou com movimento reduzido é uma fila normal, que se desliza com o dedo. */
export function Desfile() {
  const raiz = useRef<HTMLElement>(null), pista = useRef<HTMLDivElement>(null), fio = useRef<HTMLElement>(null), [cap, setCap] = useState(0), [preso, setPreso] = useState(false);
  useEffect(() => { const m = matchMedia("(prefers-reduced-motion: no-preference)"), f = () => setPreso(m.matches); f(); m.addEventListener("change", f); return () => m.removeEventListener("change", f); }, []);
  useEffect(() => {
    if (!preso) return;
    const el = raiz.current!, p = pista.current!; gsap.registerPlugin(ScrollTrigger);
    const grupos = [...p.querySelectorAll<HTMLElement>("[data-cap]")];
    const curso = () => Math.max(0, p.scrollWidth - innerWidth);
    const medir = () => { el.style.height = `calc(100svh + ${Math.round(curso() * 0.55)}px)`; };
    medir(); ScrollTrigger.addEventListener("refreshInit", medir);
    // as fotografias começam a descarregar um ecrã antes de o desfile chegar
    const io = new IntersectionObserver((e) => { if (e[0].isIntersecting) { p.querySelectorAll("img").forEach((i) => { i.loading = "eager"; }); io.disconnect(); } }, { rootMargin: "120% 0px" }); io.observe(el);
    let ultimo = 0;
    const t = gsap.to(p, { x: () => -curso(), ease: "none", scrollTrigger: { trigger: el, start: "top top", end: "bottom bottom", scrub: 0.5, invalidateOnRefresh: true }, onUpdate() {
      const f = this.progress(), meio = curso() * f + innerWidth * (0.15 + 0.7 * f); fio.current!.style.transform = `scaleX(${f})`;
      let k = 0; grupos.forEach((g, i) => { if (g.offsetLeft <= meio) k = i; }); if (k !== ultimo) { ultimo = k; setCap(k); }
    } });
    ScrollTrigger.refresh();
    return () => { io.disconnect(); ScrollTrigger.removeEventListener("refreshInit", medir); t.scrollTrigger?.kill(); t.kill(); el.style.height = ""; gsap.set(p, { clearProps: "transform" }); };
  }, [preso]);
  const saltar = (s: number) => {
    const p = pista.current!, g = [...p.querySelectorAll<HTMLElement>("[data-cap]")], k = Math.min(g.length - 1, Math.max(0, cap + s));
    if (!preso) { p.scrollBy({ left: s * innerWidth * 0.8 }); return; }
    const el = raiz.current!, total = p.scrollWidth - innerWidth, topo = el.getBoundingClientRect().top + scrollY, f = k === g.length - 1 ? 1 : Math.min(1, Math.max(0, (g[k].offsetLeft - innerWidth * 0.06) / total));
    scrollTo({ top: topo + f * (el.offsetHeight - innerHeight), behavior: "smooth" });
  };
  return (
    <section ref={raiz} className={`desfile ${preso ? "preso" : ""}`} aria-labelledby="desfile-t">
      <div className="desfile-palco">
        <div className="faixa flex items-end justify-between gap-6">
          <h2 id="desfile-t" className="t2">Gente real. <span className="text-viva">Treino real.</span></h2>
          <div className="flex gap-2.5"><button type="button" className="redondo" aria-label="Fotografias anteriores" disabled={preso && cap === 0} onClick={() => saltar(-1)}><ArrowLeft size={19} /></button><button type="button" className="redondo" aria-label="Fotografias seguintes" disabled={preso && cap === DESFILE.length - 1} onClick={() => saltar(1)}><ArrowRight size={19} /></button></div>
        </div>
        <div ref={pista} className="pista sem-barra" {...(preso ? {} : { tabIndex: 0, role: "region", "aria-label": "Fotografias do ginásio" })}>
          {DESFILE.map((g, i) => (
            <div key={g.nome} data-cap={i} className="grupo">
              {g.fotos.map(([n, l, a, alt], k) => (
                <figure key={n} className={`viva ${k % 3 === 1 ? "baixa" : k % 3 === 2 ? "alta" : ""}`} style={{ aspectRatio: `${l} / ${a}` }}>
                  {/* eslint-disable-next-line @next/next/no-img-element */}
                  <img src={`/img/desfile/${n}.webp`} alt={alt} width={l} height={a} loading="lazy" decoding="async" draggable={false} />
                </figure>
              ))}
            </div>
          ))}
        </div>
        <div className="faixa">
          <div className="capitulos">{DESFILE.map((g, i) => <div key={g.nome} className={i === cap ? "atual" : ""}><h3 className="titulo text-xl md:text-2xl">{g.nome}</h3><p className="mt-1 max-w-[52ch] text-prata">{g.texto}</p></div>)}</div>
          <div className="fio" aria-hidden="true"><i ref={fio} /></div>
        </div>
      </div>
    </section>
  );
}
