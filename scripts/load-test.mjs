import { performance } from "node:perf_hooks";

const mode = process.env.LOAD_MODE ?? "page";
const baseUrl = (process.env.BASE_URL ?? "http://localhost:3000").replace(/\/$/, "");
const token = process.env.TEST_TOKEN ?? "";
const concurrency = Number(process.env.CONCURRENCY ?? 10);
const durationSeconds = Number(process.env.DURATION_SECONDS ?? 15);
const passes = Number(process.env.TEST_PASSES ?? 1);

const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL ?? "";
const anonKey = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY ?? "";

if (!token) {
  console.error("Falta TEST_TOKEN (token de un invitado de prueba).");
  process.exit(1);
}

function requestFactory() {
  if (mode === "page") {
    return () => fetch(`${baseUrl}/i/${token}`, { redirect: "manual" });
  }

  if (mode === "og") {
    return () => fetch(`${baseUrl}/i/${token}/opengraph-image`);
  }

  if (mode === "rsvp") {
    if (!supabaseUrl || !anonKey) {
      console.error("Faltan NEXT_PUBLIC_SUPABASE_URL o NEXT_PUBLIC_SUPABASE_ANON_KEY.");
      process.exit(1);
    }
    const url = `${supabaseUrl.replace(/\/$/, "")}/rest/v1/rpc/submit_rsvp`;
    return () =>
      fetch(url, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          apikey: anonKey,
          Authorization: `Bearer ${anonKey}`,
        },
        body: JSON.stringify({
          p_token: token,
          p_passes: passes,
          p_status: "confirmed",
        }),
      });
  }

  console.error("LOAD_MODE inválido: usa page, og o rsvp.");
  process.exit(1);
}

const makeRequest = requestFactory();
const latencies = [];
let ok = 0;
let failed = 0;
const startedAt = performance.now();
const endAt = startedAt + durationSeconds * 1000;

async function worker() {
  while (performance.now() < endAt) {
    const start = performance.now();
    try {
      const response = await makeRequest();
      const elapsed = performance.now() - start;
      latencies.push(elapsed);
      if (response.ok || response.status === 307 || response.status === 308) {
        ok += 1;
      } else {
        failed += 1;
      }
    } catch {
      failed += 1;
    }
  }
}

function percentile(values, p) {
  if (values.length === 0) return 0;
  const index = Math.min(values.length - 1, Math.floor((p / 100) * values.length));
  return values[index];
}

await Promise.all(Array.from({ length: concurrency }, () => worker()));

const totalMs = performance.now() - startedAt;
latencies.sort((a, b) => a - b);
const total = ok + failed;

console.log(`Modo: ${mode}`);
console.log(`Duración: ${(totalMs / 1000).toFixed(1)} s · concurrencia ${concurrency}`);
console.log(`Peticiones: ${total} · ok ${ok} · fallidas ${failed}`);
console.log(`RPS: ${(total / (totalMs / 1000)).toFixed(2)}`);
console.log(
  `Latencia p50 ${percentile(latencies, 50).toFixed(0)} ms · p95 ${percentile(
    latencies,
    95,
  ).toFixed(0)} ms · max ${(latencies.at(-1) ?? 0).toFixed(0)} ms`,
);
