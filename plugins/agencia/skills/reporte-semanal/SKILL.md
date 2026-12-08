---
name: reporte-semanal
description: Receta y formato fijo del reporte semanal de métricas de un cliente (corto, en español, con "qué hacer esta semana"). La usa el agente analista.
---

# Reporte semanal

Corto: una pantalla. Español. Cifras con su comparación contra la semana anterior cuando exista.
Usa las preguntas y eventos de la `ficha.md` del cliente; si la ficha no define algo, omítelo en vez de inventarlo.

## Las mismas preguntas cada semana
1. ¿Cuántas visitas hubo y de dónde llegan? (`$pageview`, por fuente/referrer)
2. Las preguntas de negocio que la ficha lista en "Métricas clave" (conversiones, embudo, clics a tienda…).
3. ¿Qué fue lo más relevante de la semana?

## Formato (copiar tal cual)

```markdown
# Reporte semanal — <cliente> — <AAAA-MM-DD>

**Periodo:** <inicio> a <fin> · **Datos:** <n> eventos, <n> usuarios, <n> visitas · **Tráfico de prueba excluido:** <n> eventos
**Confianza:** <alta | media | baja: por qué>

## Visitas y de dónde llegan
| Fuente | Visitas | vs. semana anterior |
|---|---|---|

## <Pregunta de la ficha 1>
...

## Embudo
| Paso | Usuarios | % del paso anterior |
|---|---|---|

## Lo más relevante
- <2–4 viñetas, solo hechos con cifra>

## Qué hacer esta semana
1. <acción concreta, con dueño>
2. ...
3. ...

## Lo que no se pudo medir
- <consulta que falló o dato que falta, o "Nada">
```

## Reglas
- Primero los datos que hay, luego las conclusiones. Con pocos datos, dilo y no extrapoles.
- Tráfico de prueba: usa el filtro de cuentas de prueba de PostHog y reporta su volumen aparte.
- Nunca pegues datos personales (correos, nombres, IDs de persona) en el reporte; solo agregados.
- Para PDF o Excel, convierte este Markdown con las habilidades de documentos ya instaladas, solo si lo piden.
