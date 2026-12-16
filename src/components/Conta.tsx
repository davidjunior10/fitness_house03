"use client";
import Link from "next/link";
import { useState } from "react";
import { authClient } from "@/lib/auth-client";
import { juntarCarrinho } from "@/acoes/loja";
/** Só caminhos internos: bloqueia //site, /\site e endereços completos. */
const destino = (p?: string) => (p && /^\/(?![/\\])[\w\-/?=&.%]*$/.test(p) ? p : "/app");
const MSG: Record<string, string> = { INVALID_EMAIL_OR_PASSWORD: "Email ou palavra-passe incorretos.", USER_ALREADY_EXISTS: "Não foi possível criar a conta com este email. Se já tens conta, entra ou repõe a palavra-passe.", USER_ALREADY_EXISTS_USE_ANOTHER_EMAIL: "Não foi possível criar a conta com este email. Se já tens conta, entra ou repõe a palavra-passe.", PASSWORD_TOO_SHORT: "Usa pelo menos 10 caracteres na palavra-passe.", INVALID_TOKEN: "Este endereço já expirou. Pede um novo.", EMAIL_NOT_VERIFIED: "Confirma primeiro o email que te enviámos." };
export function Conta({ modo, para, token, email: temEmail = true }: { modo: "entrar" | "registar" | "recuperar" | "repor"; para?: string; token?: string; email?: boolean }) {
  const [erro, setErro] = useState(""), [ok, setOk] = useState(""), [vai, setVai] = useState(false);
  async function enviar(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault(); if (vai) return;
    const f = new FormData(e.currentTarget), email = String(f.get("email") ?? "").trim(), password = String(f.get("password") ?? ""), name = String(f.get("nome") ?? "").trim();
    setErro("");
    if (modo !== "repor" && !/^\S+@\S+\.\S+$/.test(email)) return setErro("Escreve um email válido.");
    if (modo === "registar" && name.length < 2) return setErro("Escreve o teu nome completo.");
    if ((modo === "registar" || modo === "repor") && password.length < 10) return setErro(MSG.PASSWORD_TOO_SHORT);
    setVai(true);
    const r = modo === "entrar" ? await authClient.signIn.email({ email, password })
      : modo === "registar" ? await authClient.signUp.email({ email, password, name: name.slice(0, 100) })
      : modo === "recuperar" ? await authClient.requestPasswordReset({ email, redirectTo: "/repor" })
      : await authClient.resetPassword({ newPassword: password, token: token! });
    if (r.error) { setVai(false); return setErro(r.error.status === 429 ? "Muitas tentativas. Espera alguns minutos e tenta outra vez." : MSG[r.error.code ?? ""] ?? "Não foi possível concluir. Tenta novamente."); }
    if (modo === "recuperar") { setVai(false); return setOk("Se existir uma conta com este email, vais receber um endereço para repor a palavra-passe."); }
    if (modo === "repor") return location.assign("/entrar");
    if (modo === "registar" && !(r.data as { token?: string | null })?.token) { setVai(false); return setOk("Enviámos-te um email. Abre-o para confirmares a conta."); }
    await juntarCarrinho().catch(() => {});
    location.assign(destino(para));
  }
  const T = { entrar: ["Entrar", "Entrar"], registar: ["Criar conta", "Criar conta"], recuperar: ["Repor a palavra-passe", "Enviar endereço"], repor: ["Nova palavra-passe", "Guardar palavra-passe"] }[modo];
  const extra = para ? `?para=${encodeURIComponent(para)}` : "";
  return (
    <div className="grid md:min-h-[max(36rem,calc(100svh-4rem))] lg:min-h-[min(52rem,calc(100svh-4rem))] md:grid-cols-[1.1fr_.9fr] lg:grid-cols-[1fr_1.1fr]">
      <div className="faixa max-w-lg py-9 md:py-16 lg:py-24"><h1 className="titulo text-3xl md:text-4xl">{T[0]}</h1>
        {modo === "recuperar" && !temEmail ? <p className="mt-5 text-lg">A reposição por email ainda não está ativa. Pede ajuda na receção ou liga 924 391 615.</p> : ok ? <p role="status" className="mt-5 text-lg">{ok}</p> : (
          <form onSubmit={enviar} noValidate className="mt-7 grid gap-5">
            {modo === "registar" && <div className="campo"><label htmlFor="nome">Nome completo</label><input id="nome" name="nome" className="entrada" autoComplete="name" maxLength={100} /></div>}
            {modo !== "repor" && <div className="campo"><label htmlFor="email">Email</label><input id="email" name="email" type="email" className="entrada" autoComplete="email" maxLength={254} /></div>}
            {modo !== "recuperar" && <div className="campo"><label htmlFor="password">Palavra-passe</label><input id="password" name="password" type="password" className="entrada" autoComplete={modo === "entrar" ? "current-password" : "new-password"} maxLength={128} />{modo !== "entrar" && <p className="dica">Pelo menos 10 caracteres. Uma frase curta funciona bem.</p>}</div>}
            {erro && <p role="alert" className="erro">{erro}</p>}
            <button className="btn btn-fh" disabled={vai} aria-busy={vai}>{vai ? "Um momento…" : T[1]}</button>
          </form>)}
        <p className="mt-7 grid gap-2">{modo === "entrar" ? <><span>Ainda não tens conta? <Link className="font-semibold underline" href={`/registar${extra}`}>Criar conta</Link></span><Link className="ligacao justify-self-start" href="/recuperar">Esqueci-me da palavra-passe</Link></> : <span>Já tens conta? <Link className="font-semibold underline" href={`/entrar${extra}`}>Entrar</Link></span>}</p>
        {modo === "registar" && <p className="dica mt-5">Ao criar conta aceitas os <Link className="underline" href="/termos">termos</Link> e a <Link className="underline" href="/privacidade">política de privacidade</Link>.</p>}
      </div>
      {/* eslint-disable-next-line @next/next/no-img-element */}
      <img src={modo === "registar" ? "/img/agachamento.webp" : "/img/elevacoes.webp"} alt="" className="hidden w-full object-cover object-top md:block md:h-0 md:min-h-full" />
    </div>
  );
}
