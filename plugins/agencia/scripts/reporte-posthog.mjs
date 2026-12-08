#!/usr/bin/env node
// Reporte semanal de datos SIN tokens de LLM: corre las consultas HogQL de clientes/<cliente>/consultas.json
// contra la API de PostHog y escribe clientes/<cliente>/reportes/AAAA-MM-DD-datos.md.
// Uso, desde la carpeta del proyecto del cliente:  node <agencia>/plugins/agencia/scripts/reporte-posthog.mjs [cliente]
// La llave vive en <proyecto>/.env.agencia (nunca en el repo de la agencia):
//   POSTHOG_PERSONAL_API_KEY=<llave-personal>   (llave personal con alcance query:read, solo lectura)
//   POSTHOG_PROJECT_ID=<id-del-proyecto>
//   POSTHOG_HOST=https://us.posthog.com
import { readFileSync, writeFileSync, existsSync } from "node:fs";
import { basename, dirname, join, resolve } from "node:path";
import { fileURLToPath } from "node:url";

const AGENCIA = resolve(dirname(fileURLToPath(import.meta.url)), "../../..");

export function tabla(columns, results) {
  if (!results.length) return "_Sin datos._";
  const fila = (r) => `| ${r.map((v) => (v === null || v === "" ? "—" : String(v).replace(/\|/g, "/"))).join(" | ")} |`;
  return [fila(columns), fila(columns.map(() => "---")), ...results.map(fila)].join("\n");
}

function leerEnv(archivo) {
  if (!existsSync(archivo)) return {};
  return Object.fromEntries(
    readFileSync(archivo, "utf8").split(/\r?\n/).filter((l) => /^\s*[A-Z_]+\s*=/.test(l))
      .map((l) => { const i = l.indexOf("="); return [l.slice(0, i).trim(), l.slice(i + 1).trim().replace(/^["']|["']$/g, "")]; }),
  );
}

async function consultar(env, sql, filtrarPrueba) {
  const res = await fetch(`${env.POSTHOG_HOST ?? "https://us.posthog.com"}/api/projects/${env.POSTHOG_PROJECT_ID}/query/`, {
    method: "POST",
    headers: { Authorization: `Bearer ${env.POSTHOG_PERSONAL_API_KEY}`, "Content-Type": "application/json" },
    body: JSON.stringify({ query: { kind: "HogQLQuery", query: sql, filters: { filterTestAccounts: filtrarPrueba } } }),
  });
  if (!res.ok) throw new Error(`PostHog ${res.status}: ${(await res.text()).slice(0, 300)}`);
  return res.json();
}

async function main() {
  const cliente = process.argv[2] ?? basename(process.cwd());
  const env = { ...leerEnv(join(process.cwd(), ".env.agencia")), ...process.env };
  if (!env.POSTHOG_PERSONAL_API_KEY || !env.POSTHOG_PROJECT_ID) {
    throw new Error("Falta POSTHOG_PERSONAL_API_KEY o POSTHOG_PROJECT_ID en .env.agencia de la carpeta del proyecto.");
  }
  const carpeta = join(AGENCIA, "clientes", cliente);
  const consultas = JSON.parse(readFileSync(join(carpeta, "consultas.json"), "utf8"));
  const hoy = new Date().toISOString().slice(0, 10);

  const partes = [`# Datos de la semana — ${cliente} — ${hoy}`, "",
    "_Generado por script, sin LLM. Periodo: los 7 días completos antes de hoy (UTC). Tráfico de prueba excluido salvo que se indique._", ""];
  for (const c of consultas) {
    partes.push(`## ${c.titulo}`, "");
    try {
      const r = await consultar(env, c.sql, c.filtrarPrueba !== false);
      partes.push(tabla(r.columns, r.results));
    } catch (e) {
      partes.push(`**No se pudo medir:** ${e.message}`);
    }
    partes.push("");
  }
  const salida = join(carpeta, "reportes", `${hoy}-datos.md`);
  writeFileSync(salida, partes.join("\n"));
  console.log(salida);
}

if (process.argv[2] === "--self-test") {
  const assert = (await import("node:assert/strict")).default;
  assert.equal(tabla(["a", "b"], [[1, null], ["x|y", 2]]), "| a | b |\n| --- | --- |\n| 1 | — |\n| x/y | 2 |");
  assert.equal(tabla(["a"], []), "_Sin datos._");
  assert.deepEqual(leerEnv("no-existe"), {});
  console.log("ok");
} else {
  main().catch((e) => { console.error(e.message); process.exit(1); });
}
