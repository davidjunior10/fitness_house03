"use client";
import { useEffect, useState } from "react";
/** Preenche o fuso horário do dispositivo. */
export function Fuso() { const [f, s] = useState(""); useEffect(() => s(Intl.DateTimeFormat().resolvedOptions().timeZone), []); return <input type="hidden" name="fuso" value={f} readOnly />; }
/** Mostra a pré-visualização e reduz a fotografia antes do envio. */
export async function reduzir(f: File, lado = 1280): Promise<File> {
  try {
    const b = await createImageBitmap(f, { imageOrientation: "from-image" }), e = Math.min(1, lado / Math.max(b.width, b.height)), c = document.createElement("canvas");
    c.width = Math.round(b.width * e); c.height = Math.round(b.height * e); c.getContext("2d")!.drawImage(b, 0, 0, c.width, c.height); b.close();
    const r = await new Promise<Blob | null>((ok) => c.toBlob(ok, "image/jpeg", 0.86)); return r ? new File([r], "foto.jpg", { type: "image/jpeg" }) : f;
  } catch { return f; }
}
