// Applies every SQL file in supabase/migrations, in name order.
// Usage: node --env-file=.env.local scripts/migrate.mjs
import { readdir, readFile } from "node:fs/promises";
import path from "node:path";
import pg from "pg";

const raw = process.env.POSTGRES_URL_NON_POOLING ?? process.env.POSTGRES_URL;
if (!raw) {
  console.error("POSTGRES_URL_NON_POOLING is not set. Run `vercel env pull` first.");
  process.exit(1);
}

// Supabase serves a certificate chain Node does not trust by default; strip
// sslmode from the URL and pass the TLS options explicitly instead.
const url = new URL(raw);
url.searchParams.delete("sslmode");
url.searchParams.delete("supa");

const client = new pg.Client({
  connectionString: url.toString(),
  ssl: { rejectUnauthorized: false },
});

const dir = path.join(process.cwd(), "supabase", "migrations");
const files = (await readdir(dir)).filter((f) => f.endsWith(".sql")).sort();

await client.connect();
try {
  for (const file of files) {
    const sql = await readFile(path.join(dir, file), "utf8");
    process.stdout.write(`→ ${file} … `);
    await client.query(sql);
    console.log("ok");
  }
} finally {
  await client.end();
}
