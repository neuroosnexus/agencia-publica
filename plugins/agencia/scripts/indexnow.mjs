#!/usr/bin/env node
// Avisa a Bing/Yandex (IndexNow, gratis y sin cuenta) de todas las URLs del sitemap. Sin LLM.
// Uso: node indexnow.mjs <dominio> <llave>   (la llave es pública: el sitio sirve https://<dominio>/<llave>.txt)
const [host, key] = process.argv.slice(2);
if (!host || !key) { console.error("Uso: node indexnow.mjs <dominio> <llave>"); process.exit(1); }
const check = await fetch(`https://${host}/${key}.txt`);
if (!check.ok || (await check.text()).trim() !== key) { console.error(`https://${host}/${key}.txt no devuelve la llave; ¿ya se desplegó?`); process.exit(1); }
const xml = await (await fetch(`https://${host}/sitemap.xml`)).text();
const urlList = [...xml.matchAll(/<loc>([^<]+)<\/loc>/g)].map((m) => m[1].trim());
const res = await fetch("https://api.indexnow.org/indexnow", {
  method: "POST",
  headers: { "Content-Type": "application/json; charset=utf-8" },
  body: JSON.stringify({ host, key, keyLocation: `https://${host}/${key}.txt`, urlList }),
});
console.log(`IndexNow ${res.status} · ${urlList.length} URLs`);
process.exit(res.ok ? 0 : 1);
