"use client";
import { useId, useState } from "react";
import { reduzir } from "./Cliente";
/** Campo de ficheiro que reduz fotografias grandes antes do envio. PDF segue como está. */
export function Ficheiro({ nome, rotulo, pdf }: { nome: string; rotulo: string; pdf?: boolean }) {
  const id = useId(), [m, setM] = useState("");
  return <div className="campo w-full"><label htmlFor={id}>{rotulo}</label><input id={id} type="file" name={nome} accept={`image/jpeg,image/png,image/webp${pdf ? ",application/pdf" : ""}`} className="entrada !py-2.5" aria-describedby={m ? `${id}m` : undefined} onChange={async (e) => {
    const el = e.currentTarget, f = el.files?.[0]; setM(""); if (!f) return;
    if (f.type.startsWith("image/") && f.size > 900_000) { setM("A preparar a imagem…"); const r = await reduzir(f, 1600), d = new DataTransfer(); d.items.add(r); el.files = d.files; setM(""); }
    if (el.files![0].size > 4 * 1024 * 1024) { el.value = ""; setM("O ficheiro passa de 4 MB. Escolhe um mais pequeno."); }
  }} />{m && <p id={`${id}m`} role="status" className="dica">{m}</p>}</div>;
}
