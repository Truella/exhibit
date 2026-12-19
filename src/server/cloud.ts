import "server-only";
import { createDatabaseConnector } from "@aws-amplifygen3/db-js";
import { createServerAuth } from "@aws-amplifygen3/auth-js/server";
import { Pool, type PoolClient } from "pg";
import { cookies } from "next/headers";

export class CloudError extends Error {
  constructor(public status: number, message: string) { super(message); }
}

export function cloudEnabled() {
  return process.env.EXHIBIT_MODE === "cloud" ||
    (process.env.EXHIBIT_MODE !== "local" && !!process.env.AMPLIFY_BACKEND_URL);
}

function required(key: string) {
  const value = process.env[key];
  if (!value) throw new CloudError(503, "Cloud preview is not configured.");
  return value;
}

export function authConfig() {
  return {
    baseUrl: required("AMPLIFY_BACKEND_URL").replace(/\/$/, "") + "/auth",
    publishableKey: required("AMPLIFY_BACKEND_PUBLISHABLE_KEY"),
  };
}

export async function creator(refreshCookies = false) {
  const jar = await cookies();
  const auth = createServerAuth({
    ...authConfig(),
    cookies: jar,
    setCookies: refreshCookies ? (updates) => {
      for (const { name, value, options } of updates) jar.set(name, value, { ...options, httpOnly: true });
    } : undefined,
  });
  const { data, error } = await auth.getUser();
  if (error && ![401, 403].includes(Number(error.status))) {
    throw new CloudError(503, "Could not verify the creator session.");
  }
  if (!data.user) throw new CloudError(401, "Sign in to open the studio.");
  return { id: data.user.id, displayName: data.user.name ?? null };
}

export async function transaction<T>(work: (db: PoolClient) => Promise<T>) {
  const config = await createDatabaseConnector().pgConfig();
  const pool = new Pool({ ...config, max: 1, connectionTimeoutMillis: 5000 });
  try {
    const db = await pool.connect();
    try {
      await db.query("begin");
      await db.query("set local lock_timeout = '8s'");
      await db.query("set local idle_in_transaction_session_timeout = '60s'");
      const result = await work(db);
      await db.query("commit");
      return result;
    } catch (error) {
      await db.query("rollback").catch(() => {});
      throw error;
    } finally { db.release(); }
  } finally { await pool.end(); }
}

export function storageConfig() {
  return { bucket: required("BUCKET_NAME"), region: required("BUCKET_REGION") };
}
