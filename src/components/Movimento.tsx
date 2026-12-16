"use client";
import { useEffect, useRef } from "react";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
/** O conteúdo está visível por omissão; a animação só corre se houver JS e movimento permitido.
 *  Em ecrãs táteis e aparelhos modestos não há paralaxe ligada ao scroll: só entradas curtas, feitas uma vez. */
export function Movimento({ tipo, children, className }: { tipo: "cortina" | "deriva" | "fila"; children: React.ReactNode; className?: string }) {
  const r = useRef<HTMLDivElement>(null);
  useEffect(() => {
    const el = r.current!; gsap.registerPlugin(ScrollTrigger); ScrollTrigger.config({ ignoreMobileResize: true });
    const n = navigator as Navigator & { deviceMemory?: number }, modesto = (n.hardwareConcurrency ?? 8) <= 4 || (n.deviceMemory ?? 8) <= 3;
    if (el.getBoundingClientRect().top < innerHeight * 0.6 && tipo !== "deriva") return; // já está à vista: não a escondemos para a animar
    const mm = gsap.matchMedia();
    mm.add({ toque: "(hover: none), (pointer: coarse)", rato: "(hover: hover) and (pointer: fine)", calmo: "(prefers-reduced-motion: reduce)" }, (c) => {
      const { toque, calmo } = c.conditions!; if (calmo) return;
      const leve = toque || modesto, dur = leve ? 0.55 : 1;
      if (tipo === "cortina") gsap.fromTo(el, { clipPath: "inset(0 0 100% 0)" }, { clipPath: "inset(0 0 0% 0)", duration: dur * 1.1, ease: "expo.out", clearProps: "clipPath", scrollTrigger: { trigger: el, start: "top 90%", once: true } });
      if (tipo === "deriva" && !leve) gsap.fromTo(el.querySelectorAll("img"), { yPercent: -6, scale: 1.14 }, { yPercent: 6, scale: 1.14, ease: "none", scrollTrigger: { trigger: el, start: "top bottom", end: "bottom top", scrub: 0.6 } });
      if (tipo === "fila") gsap.from(el.firstElementChild?.children ?? [], { x: leve ? 0 : -36, y: leve ? 18 : 0, opacity: 0, duration: dur * 0.8, ease: "expo.out", stagger: leve ? 0.05 : 0.08, clearProps: "all", scrollTrigger: { trigger: el, start: "top 88%", once: true } });
    }, el);
    return () => mm.revert();
  }, [tipo]);
  return <div ref={r} className={className}>{children}</div>;
}
