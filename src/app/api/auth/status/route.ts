import { connection } from "next/server";
import { apiJson } from "@/lib/auth/request";
import { persistenceStatus } from "@/lib/auth/config";
import { getSession } from "@/lib/auth/session";

export async function GET() {
  await connection();
  const persistence = persistenceStatus();
  const session = persistence.configured ? await getSession() : null;
  return apiJson({ persistence, authenticated: Boolean(session), session });
}

