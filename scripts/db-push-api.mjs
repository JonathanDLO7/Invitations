import { readdir, readFile } from "node:fs/promises";
import path from "node:path";

const token = process.env.SUPABASE_ACCESS_TOKEN;
const projectUrl = process.env.NEXT_PUBLIC_SUPABASE_URL;

if (!token || !projectUrl) {
  console.error("Faltan SUPABASE_ACCESS_TOKEN o NEXT_PUBLIC_SUPABASE_URL en .env.local");
  process.exit(1);
}

const ref = new URL(projectUrl).hostname.split(".")[0];
const api = `https://api.supabase.com/v1/projects/${ref}`;
const headers = {
  Authorization: `Bearer ${token}`,
  "Content-Type": "application/json",
};

async function run(sql, readOnly) {
  const response = await fetch(`${api}/database/query`, {
    method: "POST",
    headers,
    body: JSON.stringify({ query: sql, read_only: readOnly }),
  });

  const text = await response.text();
  if (!response.ok) {
    throw new Error(`HTTP ${response.status}: ${text}`);
  }

  return text ? JSON.parse(text) : [];
}

await run(
  `create schema if not exists supabase_migrations;
   create table if not exists supabase_migrations.schema_migrations (
     version text not null primary key,
     statements text[],
     name text
   );`,
  false,
);

const history = await run(
  "select version from supabase_migrations.schema_migrations order by version",
  true,
);
const applied = new Set(history.map((row) => row.version));

const migrationsDir = path.join("supabase", "migrations");
const files = (await readdir(migrationsDir)).filter((file) => file.endsWith(".sql")).sort();

let count = 0;

for (const file of files) {
  const match = file.match(/^(\d{14})_(.+)\.sql$/);
  if (!match) {
    console.warn(`Omitida (nombre inválido): ${file}`);
    continue;
  }

  const [, version, name] = match;
  if (applied.has(version)) {
    console.log(`Omitida (ya aplicada): ${version}_${name}`);
    continue;
  }

  const sql = await readFile(path.join(migrationsDir, file), "utf8");
  console.log(`Aplicando ${version}_${name}...`);
  await run(sql, false);

  const safeName = name.replace(/'/g, "''");
  await run(
    `insert into supabase_migrations.schema_migrations (version, name, statements)
     values ('${version}', '${safeName}', null)
     on conflict (version) do update set name = excluded.name;`,
    false,
  );

  count += 1;
}

console.log(count === 0 ? "Base de datos al día." : `Migraciones aplicadas: ${count}.`);
