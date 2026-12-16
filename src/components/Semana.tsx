"use client";
import { useState } from "react";
import { Barra, type EstadoDia } from "./Barra";
/** Momento interativo da página inicial: o visitante carrega a barra dia a dia. */
export function Semana() {
  const [f, setF] = useState<boolean[]>([true, true, false, false, false, false, false]);
  const uteis = f.slice(0, 5).filter(Boolean).length;
  return (
    <div>
      <Barra escuro onDia={(i) => setF((a) => a.map((x, j) => (i === j ? !x : x)))} dias={f.map((x): EstadoDia => (x ? "feito" : "futuro"))} titulo="Experimenta: carrega num dia para pôr o disco na barra" />
      <p className="mt-5 text-lg font-semibold" aria-live="polite">{uteis === 5 ? "Barra cheia. Semana cumprida." : `${uteis} de 5 discos. Toca num dia para carregar a barra.`}</p>
    </div>
  );
}
