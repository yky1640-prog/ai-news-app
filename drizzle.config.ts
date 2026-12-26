import { config } from "dotenv";
import { defineConfig } from "drizzle-kit";

config({ path: ".env.local", quiet: true });

export default defineConfig({
  dialect: "postgresql",
  schema: "./db/schema.ts",
  out: "./drizzle",
  // 스키마 변경은 풀러를 거치지 않는 직접 연결을 쓴다
  dbCredentials: { url: process.env.DATABASE_URL_UNPOOLED! },
});
