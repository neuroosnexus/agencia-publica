---
name: alta-de-cliente
description: Da de alta un cliente nuevo en la agencia. Crea clientes/<cliente>/ficha.md y reportes/, y lista los accesos de solo lectura que hay que pedirle.
argument-hint: <nombre-del-cliente>
disable-model-invocation: true
---

# Alta de cliente

Corre en el repo de la agencia (por defecto `<ruta-de-la-agencia>`).

1. Nombre de carpeta: `$ARGUMENTS` en minúsculas con guiones. Si ya existe `clientes/<cliente>/`, detente y avisa.
2. Pregunta lo que falte para la ficha (una sola ronda de preguntas): sitio, qué vende o cómo gana dinero,
   objetivos, métricas clave, herramientas de analítica, páginas clave, carpeta local del proyecto.
3. Crea `clientes/<cliente>/reportes/.gitkeep` y `clientes/<cliente>/ficha.md` con esta plantilla:

```markdown
# Ficha — <cliente>

## Negocio
- Sitio: <dominio>
- Qué es: <una línea>
- Cómo gana dinero: <...>
- Carpeta local del proyecto: <ruta>
- Despliegue: <cómo se publica; p. ej. "push a main = producción">

## Objetivos
- <...>

## Métricas clave (las preguntas del reporte semanal)
1. <...>

## Eventos de analítica
| Evento | Propiedades | Qué significa |
|---|---|---|

## Páginas clave (para SEO)
- <url>

## Accesos que existen (sin llaves)
| Herramienta | Dónde está configurado | Permiso |
|---|---|---|

## Notas
- <inicio de la analítica, datos de prueba, etc.>
```

4. Entrega la lista de accesos que hay que pedirle al cliente, **siempre de solo lectura**:
   - Analítica (PostHog: llave personal con alcance de solo lectura; GA4: rol Lector).
   - Google Search Console: usuario con permiso restringido.
   - Repositorio (solo si se harán propuestas de SEO por pull request): lectura, o colaborador sin permiso de fusionar a la rama principal.
   Recuérdale que esos accesos se configuran **en la carpeta del proyecto del cliente**, nunca en este repo.
5. Nunca escribas llaves, tokens ni contraseñas en la ficha: solo qué acceso existe y dónde vive.
