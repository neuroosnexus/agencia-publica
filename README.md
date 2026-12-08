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
