import { neon } from "@neondatabase/serverless";
import { drizzle, type NeonHttpDatabase } from "drizzle-orm/neon-http";
import { getDatabaseUrl } from "./env";
import * as schema from "./schema";

export type AuraDatabase = NeonHttpDatabase<typeof schema>;

let cachedUrl: string | null = null;
let cachedDb: AuraDatabase | null = null;

export function getDb(): AuraDatabase | null {
  const url = getDatabaseUrl();
  if (!url) return null;
  if (cachedDb && cachedUrl === url) return cachedDb;
  const sql = neon(url);
  cachedUrl = url;
  cachedDb = drizzle(sql, { schema });
  return cachedDb;
}
