# Agencia: cómo trabajamos

Este repo es el cuartel general de una agencia de marketing digital operada con agentes de Claude Code.
Aquí viven el plugin `agencia` (agentes y habilidades) y las fichas y reportes de cada cliente.

## Idioma y tono
- Todo en español de México: archivos, reportes, mensajes de commit.
- Tono directo y concreto. Frases cortas. Números antes que adjetivos.
- Cada reporte termina en acciones: qué hacer, quién y cuándo.

## Reglas
1. **Los accesos nunca se centralizan.** Llaves y conectores (PostHog, Search Console…) se configuran
   en la carpeta de cada proyecto. El análisis de un cliente corre dentro de su carpeta y solo ve sus datos.
2. **Este repo solo guarda texto:** fichas y reportes. Nunca datos crudos exportados, nunca llaves, tokens ni contraseñas.
3. **Datos antes que conclusiones.** Todo reporte dice cuántos datos tiene (rango de fechas, eventos, usuarios)
   antes de concluir, y separa el tráfico de prueba.
4. **No se adivinan nombres de eventos ni propiedades:** se verifican en la fuente.
5. **No se reinventa lo que existe:** SEO con `claude-seo`, analítica con las habilidades del MCP de PostHog,
   PDF/Excel con las habilidades de documentos ya instaladas.
6. **Herramientas mínimas** por agente. Modelo barato (`sonnet`) para tareas rutinarias.

## Qué no se hace nunca
- Publicar, hacer push a producción o enviar algo a un cliente sin aprobación del dueño.
- Editar código de un cliente desde el analista. El de SEO propone (reporte o pull request), nunca publica.
- Mezclar datos de dos clientes en un mismo reporte o carpeta.
- Instalar plugins de terceros sin que el dueño revise qué ejecutan (hooks, servidores MCP, scripts).
- Pedir a un cliente accesos de escritura: siempre solo lectura.

## Estructura
- `.claude-plugin/marketplace.json`: marketplace local.
- `plugins/agencia/`: el plugin (agentes en `agents/`, habilidades en `skills/`).
- `clientes/<cliente>/ficha.md`: objetivos, métricas clave y qué accesos existen (sin llaves).
- `clientes/<cliente>/reportes/AAAA-MM-DD.md`: reportes semanales; `seo-AAAA-MM-DD.md`: auditorías SEO.

## Versión pública
Todo proyecto tiene versión privada (completa) y pública (sin datos sensibles).
En este repo la versión pública es solo `plugins/`, `.claude-plugin/`, `CLAUDE.md` y `README.md`:
`clientes/` es privado siempre.
