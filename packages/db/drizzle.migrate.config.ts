import { defineConfig } from "drizzle-kit";

const url = process.env.MIGRATION_DATABASE_URL;
if (!url) {
  throw new Error("MIGRATION_DATABASE_URL is required to apply migrations");
}

export default defineConfig({
  dialect: "postgresql",
  schema: "./src/index.ts",
  out: "./drizzle",
  dbCredentials: { url },
  strict: true,
  verbose: true,
});
