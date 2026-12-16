"use client";
import { useEffect, useRef } from "react";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
/** Envolve a página inicial. Faz duas coisas:
 *  1. o conteúdo com `data-surge` aparece à medida que se desce;
 *  2. as imagens com a classe `viva` reagem ao rato: deslocam-se um pouco e uma luz vermelha segue o ponteiro.
 *  Sem JavaScript ou com movimento reduzido, tudo está visível e parado. */
export function Palco({ children }: { children: React.ReactNode }) {
  const r = useRef<HTMLDivElement>(null);
  useEffect(() => {
    const el = r.current!; gsap.registerPlugin(ScrollTrigger); ScrollTrigger.config({ ignoreMobileResize: true });
    gsap.ticker.lagSmoothing(0); // num computador lento a animação salta imagens, mas acaba a horas
    const mm = gsap.matchMedia();
    mm.add("(prefers-reduced-motion: no-preference)", () => {
      const perto = matchMedia("(hover: none), (max-width: 767px)").matches;
      for (const x of el.querySelectorAll<HTMLElement>("[data-surge]")) {
        if (x.getBoundingClientRect().top < innerHeight * 0.85) continue; // já à vista: não se esconde para animar
        const tipo = x.dataset.surge, gatilho = { trigger: x, start: "top 86%", once: true };
        if (tipo === "texto") gsap.from(x.children, { y: perto ? 20 : 34, opacity: 0, duration: 0.8, ease: "expo.out", stagger: 0.07, clearProps: "all", scrollTrigger: gatilho });
        if (tipo === "fila") gsap.from(x.children, { y: perto ? 24 : 56, opacity: 0, duration: 0.75, ease: "expo.out", stagger: 0.06, clearProps: "all", scrollTrigger: gatilho });
        if (tipo === "foto") gsap.fromTo(x, { clipPath: "inset(0% 100% 0% 0%)" }, { clipPath: "inset(0% 0% 0% 0%)", duration: 1.1, ease: "expo.inOut", clearProps: "clipPath", scrollTrigger: { ...gatilho, start: "top 80%" } });
      }
    }, el);
    mm.add("(prefers-reduced-motion: no-preference) and (hover: hover) and (pointer: fine)", () => {
      const vistas = new Set<HTMLElement>(), io = new IntersectionObserver((es) => { for (const e of es) if (e.isIntersecting) vistas.add(e.target as HTMLElement); else vistas.delete(e.target as HTMLElement); });
      for (const x of el.querySelectorAll<HTMLElement>(".viva")) io.observe(x);
      let ax = 0, ay = 0, x = 0, y = 0, ativo = false, sob: HTMLElement | null = null;
      const passo = () => {
        x += (ax - x) * 0.09; y += (ay - y) * 0.09;
        for (const v of vistas) { v.style.setProperty("--px", x.toFixed(3)); v.style.setProperty("--py", y.toFixed(3)); }
        if (Math.abs(ax - x) + Math.abs(ay - y) < 0.004) { gsap.ticker.remove(passo); ativo = false; }
      };
      const mover = (e: PointerEvent) => {
        ax = (e.clientX / innerWidth) * 2 - 1; ay = (e.clientY / innerHeight) * 2 - 1;
        const v = (e.target as HTMLElement).closest?.<HTMLElement>(".viva, .cine-palco, [data-luz]") ?? null, alvo = v?.matches(".viva") ? v : v?.querySelector<HTMLElement>(".viva") ?? null;
        if (sob && sob !== alvo) sob.style.setProperty("--luz", "0");
        if (alvo) { const c = alvo.getBoundingClientRect(); alvo.style.setProperty("--lx", `${e.clientX - c.left}px`); alvo.style.setProperty("--ly", `${e.clientY - c.top}px`); alvo.style.setProperty("--luz", "1"); }
        sob = alvo;
        if (!ativo) { ativo = true; gsap.ticker.add(passo); }
      };
      el.addEventListener("pointermove", mover, { passive: true });
      return () => { io.disconnect(); el.removeEventListener("pointermove", mover); gsap.ticker.remove(passo); };
    });
    return () => mm.revert();
  }, []);
  return <div ref={r} className="palco escuro">{children}</div>;
}
