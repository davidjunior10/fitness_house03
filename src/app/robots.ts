export const dynamic = "force-dynamic";
export default function R() { const b = process.env.BETTER_AUTH_URL ?? "http://localhost:3000"; return { rules: { userAgent: "*", allow: "/", disallow: ["/app", "/admin", "/api", "/checkout", "/carrinho", "/encomenda", "/repor"] }, sitemap: `${b}/sitemap.xml` }; }
