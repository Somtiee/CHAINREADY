import "server-only";
import { getPersistenceConfig } from "./config";

export class PersistenceUnavailableError extends Error {}
export class PersistenceRequestError extends Error {
  constructor(readonly status: number) {
    super(`Persistence request failed (${status}).`);
    this.name = "PersistenceRequestError";
  }
}

async function request<T>(path: string, init: RequestInit = {}): Promise<T> {
  const config = getPersistenceConfig();
  if (!config.configured) throw new PersistenceUnavailableError("Cloud persistence is not configured.");
  const headers = new Headers({
    apikey: config.secret,
    "content-type": "application/json",
    prefer: "return=representation",
  });
  if (!config.secret.startsWith("sb_")) headers.set("authorization", `Bearer ${config.secret}`);
  new Headers(init.headers).forEach((value, key) => headers.set(key, value));
  const response = await fetch(`${config.url}/rest/v1/${path}`, {
    ...init,
    headers,
    cache: "no-store",
  });
  const text = await response.text();
  if (!response.ok) throw new PersistenceRequestError(response.status);
  return text ? JSON.parse(text) as T : ([] as T);
}

export const db = {
  select<T>(table: string, query: string) { return request<T[]>(`${table}?${query}`, { method: "GET" }); },
  insert<T>(table: string, value: unknown) { return request<T[]>(table, { method: "POST", body: JSON.stringify(value) }); },
  upsert<T>(table: string, value: unknown) { return request<T[]>(table, { method: "POST", headers: { prefer: "return=representation,resolution=merge-duplicates" }, body: JSON.stringify(value) }); },
  update<T>(table: string, query: string, value: unknown) { return request<T[]>(`${table}?${query}`, { method: "PATCH", body: JSON.stringify(value) }); },
  delete<T>(table: string, query: string) { return request<T[]>(`${table}?${query}`, { method: "DELETE" }); },
  rpc<T>(name: string, value: unknown) { return request<T>(`rpc/${name}`, { method: "POST", body: JSON.stringify(value) }); },
};

