# Agencia

Cuartel general de la agencia: plugin de Claude Code `agencia` (agentes `analista` y `seo`,
habilidades `reporte-semanal` y `alta-de-cliente`) y las fichas y reportes de cada cliente.
Reglas de trabajo en [CLAUDE.md](CLAUDE.md).

## Agregar un cliente
Desde esta carpeta:

```
claude "/agencia:alta-de-cliente nombre-del-cliente"
```

Crea `clientes/<cliente>/ficha.md` y `reportes/`, y te da la lista de accesos de solo lectura que hay que pedir.
Los accesos (MCP de PostHog, Search Console…) se configuran **en la carpeta del proyecto del cliente**, nunca aquí.

## Instalar el plugin en un proyecto
En `<proyecto>/.claude/settings.json` agrega (sin borrar lo que haya):

```json
{
  "extraKnownMarketplaces": {
    "agencia": { "source": { "source": "directory", "path": "<ruta-de-la-agencia>" } }
  },
  "enabledPlugins": { "agencia@agencia": true }
}
```

O, lo mismo por CLI desde la carpeta del proyecto (escribe ese mismo archivo):

```
claude plugin marketplace add <ruta-de-la-agencia> --scope project
claude plugin install agencia@agencia --scope project
```

Revisa con `claude plugin list` (debe decir `agencia@agencia … ✔ enabled`) y `/agents`.
El plugin se lee en su lugar desde este repo: los cambios a agentes y habilidades aplican sin reinstalar.

## Reporte semanal sin tokens (automático)
Cada lunes a las 08:00 el Programador de tareas de Windows corre `plugins/agencia/scripts/semanal.cmd <carpeta-del-proyecto>`:
consulta PostHog con las SQL de `clientes/<cliente>/consultas.json`, escribe `reportes/AAAA-MM-DD-datos.md`
y hace commit y push al repo privado. No usa LLM.

Requisito por proyecto, en `<proyecto>/.env.agencia` (git lo ignora; nunca en este repo):
```
POSTHOG_PERSONAL_API_KEY=<llave-personal>      # llave personal, alcance solo "query:read"
POSTHOG_PROJECT_ID=<id-del-proyecto>
POSTHOG_HOST=https://us.posthog.com
```
Registrar la tarea de un cliente nuevo:
```
schtasks /Create /TN "Agencia\<cliente> semanal" /SC WEEKLY /D MON /ST 08:00 /TR "<agencia>\plugins\agencia\scripts\semanal.cmd <carpeta-del-proyecto>"
```
El analista (con LLM) es opcional: lee ese archivo de datos y solo agrega interpretación y "qué hacer".

## Avisar a Bing de páginas nuevas (IndexNow, sin tokens)
El sitio sirve una llave pública en `https://<dominio>/<llave>.txt`. Tras publicar páginas nuevas:
```
node <agencia>/plugins/agencia/scripts/indexnow.mjs <dominio> <llave>
```
Envía todas las URLs del `sitemap.xml`. La llave de cada cliente se anota en su ficha.

## Analizar Reels y TikToks con solo el link (Gemini, capa gratuita)
Pegas el link y recibes un análisis: gancho, estructura, textos en pantalla, audio, CTA y 3 ideas para replicarlo.
yt-dlp descarga el video a una carpeta temporal, Gemini lo ve y lo escucha completo, y al terminar se borra.

Instalar (una vez):
```
winget install yt-dlp.yt-dlp
setx GEMINI_API_KEY "<tu-llave>"      # gratis en https://aistudio.google.com/apikey
```
Cierra y abre la terminal. Después:
```
node <agencia>/plugins/agencia/scripts/analizar-video.mjs            # pega links uno tras otro; "salir" para terminar
node <agencia>/plugins/agencia/scripts/analizar-video.mjs <link>     # un solo video
```
Opcional: `GEMINI_MODEL` (por defecto `gemini-2.5-flash`), `VIDEO_PROMPT` (tu propia pregunta) y
`VIDEO_COOKIES=firefox` si Instagram pide iniciar sesión (usa la sesión de ese navegador; mejor con una cuenta secundaria).

Límites: videos de hasta 14 MB (un Reel o TikTok normal pesa menos). Si un sitio cambia y deja de descargar: `winget upgrade yt-dlp.yt-dlp`.
En la capa gratuita Google puede usar lo que envías para mejorar sus productos: úsala con videos públicos, no con material privado de clientes.

## Correr cada agente
Desde la carpeta del proyecto del cliente. `--add-dir` deja que el agente escriba el reporte aquí.

**Analista (reporte semanal):**
```
claude -p --agent agencia:analista --add-dir <ruta-de-la-agencia> --allowedTools "mcp__posthog__exec,Read,Glob,Write,Skill" --permission-mode acceptEdits "Reporte semanal de este proyecto"
```

**SEO (auditoría mensual):**
```
claude --agent agencia:seo --add-dir <ruta-de-la-agencia> "Auditoría SEO mensual de este proyecto"
```
(Interactivo, para aprobar los comandos de `claude-seo` que corra.)

Dentro de una sesión también puedes pedir: "usa el agente analista para el reporte semanal".

## Validar el plugin
```
claude plugin validate <ruta-de-la-agencia>
```

## Versión pública y privada
- Privada: todo el repo.
- Pública: solo `plugins/`, `.claude-plugin/`, `CLAUDE.md` y `README.md`. `clientes/` nunca se publica.

Para actualizar la pública: `bash exportar-publica.sh`, luego commit y push en `../agencia-publica`.
El script falla si encuentra datos de clientes o rutas personales.
