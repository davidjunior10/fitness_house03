import { SITE } from "@/lib/ambiente";
export const dynamic = "force-dynamic";
export default function R() { const b = SITE; return { rules: { userAgent: "*", allow: "/", disallow: ["/app", "/admin", "/api", "/checkout", "/carrinho", "/encomenda", "/repor"] }, sitemap: `${b}/sitemap.xml` }; }
