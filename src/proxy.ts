import { NextResponse, type NextRequest } from "next/server";

// CSP com nonce por pedido. A autorização NÃO é feita aqui: cada página e ação verifica a sessão na base de dados.
export function proxy(req: NextRequest) {
  const nonce = Buffer.from(crypto.randomUUID()).toString("base64");
  const dev = process.env.NODE_ENV === "development";
  const csp = [
    "default-src 'self'",
    `script-src 'self' 'nonce-${nonce}' 'strict-dynamic'${dev ? " 'unsafe-eval'" : ""}`,
    "style-src 'self' 'unsafe-inline'",
    "img-src 'self' blob: data:", "media-src 'self' blob:", "font-src 'self'",
    `connect-src 'self'${dev ? " ws:" : ""}`,
    "object-src 'none'", "base-uri 'self'", "form-action 'self'", "frame-ancestors 'none'",
  ].join("; ");
  const headers = new Headers(req.headers);
  headers.set("x-nonce", nonce);
  headers.set("content-security-policy", csp);
  const res = NextResponse.next({ request: { headers } });
  res.headers.set("content-security-policy", csp);
  if (/^\/(app|admin|encomenda|checkout|carrinho)/.test(req.nextUrl.pathname)) res.headers.set("cache-control", "private, no-store");
  return res;
}
export const config = { matcher: [{ source: "/((?!_next/static|_next/image|img/|video/|icon|apple-icon|favicon).*)", missing: [{ type: "header", key: "next-router-prefetch" }] }] };
