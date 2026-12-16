import { auth } from "@/lib/auth";
import { configurado, DESLIGADO } from "@/lib/ambiente";
import { toNextJsHandler } from "better-auth/next-js";
const h = toNextJsHandler(auth), fechado = () => Response.json({ message: DESLIGADO }, { status: 503 });
export const GET = (r: Request) => (configurado ? h.GET(r) : fechado());
export const POST = (r: Request) => (configurado ? h.POST(r) : fechado());
