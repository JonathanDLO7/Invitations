import { writeFile } from "node:fs/promises";

const token = process.env.SUPABASE_ACCESS_TOKEN;
const projectUrl = process.env.NEXT_PUBLIC_SUPABASE_URL;

if (!token || !projectUrl) {
  console.error("Faltan SUPABASE_ACCESS_TOKEN o NEXT_PUBLIC_SUPABASE_URL en .env.local");
  process.exit(1);
}

const ref = new URL(projectUrl).hostname.split(".")[0];
const response = await fetch(`https://api.supabase.com/v1/projects/${ref}/types/typescript`, {
  headers: { Authorization: `Bearer ${token}` },
});

if (!response.ok) {
  console.error(`Error ${response.status}: ${await response.text()}`);
  process.exit(1);
}

const payload = await response.json();
if (typeof payload.types !== "string" || payload.types.length === 0) {
  console.error("La API no devolvió tipos.");
  process.exit(1);
}

await writeFile("lib/supabase/database.types.ts", payload.types, "utf8");
console.log(`Tipos generados: ${payload.types.length} bytes.`);
