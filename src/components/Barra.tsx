// Os cinco discos do logótipo são os cinco dias obrigatórios. Sábado e domingo são os fechos, opcionais.
export type EstadoDia = "feito" | "hoje" | "falhado" | "futuro";
export const DIAS = ["Seg", "Ter", "Qua", "Qui", "Sex", "Sáb", "Dom"];
const ALT = [44, 64, 84, 104, 124];
export function Barra({ dias, escuro = false, rotulos = true, titulo, onDia }: { dias: EstadoDia[]; escuro?: boolean; rotulos?: boolean; titulo: string; onDia?: (i: number) => void }) {
  const tinta = escuro ? "#e9ecef" : "#1a1d21";
  return (
    <svg viewBox={`0 0 340 ${rotulos ? 164 : 134}`} className="block w-full h-auto overflow-visible" role={onDia ? "group" : "img"} aria-label={titulo}>
      <rect x="0" y="61" width="340" height="11" rx="2" fill={escuro ? "#8c95a2" : "#a3abb6"} />
      {dias.map((e, i) => {
        const util = i < 5, w = util ? 30 : 18, h = util ? ALT[i] : 34, x = util ? 18 + i * 42 : 244 + (i - 5) * 42 + 6, feito = e === "feito";
        return (
          <g key={i} {...(onDia ? { onClick: () => onDia(i), onKeyDown: (ev: React.KeyboardEvent) => { if (ev.key === "Enter" || ev.key === " ") { ev.preventDefault(); onDia(i); } }, tabIndex: 0, role: "checkbox", "aria-checked": feito, "aria-label": DIAS[i], style: { cursor: "pointer" } } : {})}>
            {onDia && <rect x={x - 6} y="0" width="42" height="160" fill="transparent" />}
            <rect x={x} y={66.5 - h / 2} width={w} height={h} rx="3" fill={escuro ? "#15171a" : "#fff"} />
            <rect x={x + 1} y={67.5 - h / 2} width={w - 2} height={h - 2} rx="2.5" fill="none" stroke={e === "hoje" ? tinta : escuro ? "#9aa3af" : "#7d8591"} strokeWidth={e === "hoje" ? 3 : 1.6} strokeDasharray={e === "falhado" ? "4 4" : undefined} />
            <rect className="disco" x={x} y={66.5 - h / 2} width={w} height={h} rx="3" fill={util ? "#d50f18" : escuro ? "#e9ecef" : "#3a3f47"} style={{ opacity: feito ? 1 : 0, transform: feito ? "none" : "translateX(26px)" }} />
            {rotulos && <text x={x + w / 2} y="156" textAnchor="middle" fontSize="13" fontWeight={e === "hoje" ? 800 : 560} fill={tinta}>{DIAS[i]}</text>}
          </g>
        );
      })}
    </svg>
  );
}
