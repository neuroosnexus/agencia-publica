#!/usr/bin/env node
// Analiza un Reel, TikTok o Short con Gemini a partir del link. Sin dependencias: yt-dlp + fetch.
// Uso: node analizar-video.mjs           (pide links uno tras otro; escribe "salir" para terminar)
//      node analizar-video.mjs <link>    (un solo video)
// Requiere: yt-dlp en el PATH y GEMINI_API_KEY (gratis en https://aistudio.google.com/apikey).
import { execFileSync } from "node:child_process";
import { mkdtempSync, readFileSync, readdirSync, rmSync } from "node:fs";
import { tmpdir } from "node:os";
import { join, extname } from "node:path";
import { createInterface } from "node:readline/promises";

const KEY = process.env.GEMINI_API_KEY;
const MODEL = process.env.GEMINI_MODEL || "gemini-2.5-flash";
const PROMPT = process.env.VIDEO_PROMPT ||
  "Eres analista de una agencia de marketing digital. Analiza este video corto en español de México: " +
  "1) gancho de los primeros 3 segundos, 2) estructura y ritmo, 3) textos en pantalla, 4) audio y música, " +
  "5) llamado a la acción, 6) por qué funciona o no, 7) tres ideas concretas para replicarlo en otra marca.";
const MIME = { ".mp4": "video/mp4", ".webm": "video/webm", ".mov": "video/quicktime" };

async function analizar(url) {
  const dir = mkdtempSync(join(tmpdir(), "video-"));
  try {
    const cookies = process.env.VIDEO_COOKIES ? ["--cookies-from-browser", process.env.VIDEO_COOKIES] : []; // Instagram suele pedir sesión
    // "--" evita que un link que empiece con "-" se lea como opción de yt-dlp
    execFileSync("yt-dlp", ["-q", "--no-playlist", "-f", "b[ext=mp4]/b", ...cookies, "-o", join(dir, "v.%(ext)s"), "--", url], { stdio: "inherit" });
    const file = join(dir, readdirSync(dir)[0]);
    const data = readFileSync(file);
    // shortcut: el video va dentro de la petición (límite de 20 MB ya en base64); alcanza para Reels/TikToks normales. Si no alcanza, usar la Files API de Gemini.
    if (data.length > 14e6) throw new Error(`el video pesa ${(data.length / 1e6).toFixed(1)} MB; el máximo es 14 MB`);
    const res = await fetch(`https://generativelanguage.googleapis.com/v1beta/models/${MODEL}:generateContent`, {
      method: "POST",
      headers: { "Content-Type": "application/json", "x-goog-api-key": KEY },
      body: JSON.stringify({ contents: [{ parts: [
        { inline_data: { mime_type: MIME[extname(file)] || "video/mp4", data: data.toString("base64") } },
        { text: PROMPT },
      ] }] }),
    });
    const json = await res.json();
    if (!res.ok) throw new Error(`Gemini ${res.status}: ${json.error?.message}`);
    return json.candidates?.[0]?.content?.parts?.map((p) => p.text).join("") || "(Gemini no devolvió texto)";
  } finally {
    rmSync(dir, { recursive: true, force: true }); // no se guarda ningún video
  }
}

if (!KEY) { console.error("Falta GEMINI_API_KEY. Créala gratis en https://aistudio.google.com/apikey"); process.exit(1); }
if (process.argv[2]) {
  try { console.log(await analizar(process.argv[2])); } catch (e) { console.error("Error:", e.message); process.exit(1); }
} else {
  const rl = createInterface({ input: process.stdin, output: process.stdout });
  while (true) {
    const url = (await rl.question("\nPega el link (o 'salir'): ")).trim();
    if (url === "salir") break;
    if (!url) continue;
    console.log("Descargando y analizando...\n");
    try { console.log(await analizar(url)); } catch (e) { console.error("Error:", e.message); } // un link malo no cierra el programa
  }
  rl.close();
}
