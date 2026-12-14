import { defineConfig } from "drizzle-kit";
import { loadMonorepoEnv } from "./src/env";

loadMonorepoEnv();

export default defineConfig({
  schema: "./src/schema.ts",
  out: "./drizzle",
  dialect: "postgresql",
  dbCredentials: {
    url: process.env.DATABASE_URL || "postgresql://placeholder:placeholder@localhost:5432/aura",
  },
});
