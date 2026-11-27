import { connection } from "next/server";
import { apiJson, validRequestOrigin } from "@/lib/auth/request";
import { revokeSession } from "@/lib/auth/session";
export async function POST(request: Request) { await connection(); if (!validRequestOrigin(request)) return apiJson({ error: "Invalid request origin." }, 403); await revokeSession(); return apiJson({ authenticated: false }); }

