import { neon } from "@neondatabase/serverless";
import { drizzle } from "drizzle-orm/neon-http";
import * as schema from "./schema";

if (!process.env.DATABASE_URL) {
  throw new Error("DATABASE_URL이 없습니다. `neon env pull`을 실행하세요.");
}

export const db = drizzle(neon(process.env.DATABASE_URL), { schema });
