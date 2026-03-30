# Contribuir a cuencasantalucia.uy

Gracias por querer contribuir.

## Objetivo del proyecto

Este proyecto busca mostrar el estado hídrico de la cuenca del río Santa Lucía usando fuentes reales y trazables. La prioridad no es “rellenar” datos, sino mantener claridad sobre qué es directo, qué es parseado y cuándo no hay datos confiables.

## Principios para contribuir

- No inventar datos ni usar fallbacks simulados en producción.
- Preferir fuentes oficiales o institucionales.
- Si una fuente es frágil, marcar menor confianza en vez de aparentar precisión.
- Mantener la interfaz simple, visual y en español.
- Separar claramente ingestión, normalización, análisis y presentación.

## Entorno local

```bash
npm install
npm run dev
```

Antes de abrir un cambio:

```bash
npm run typecheck
npm run build
```

## Estructura relevante

- `src/lib/sources/adapters`
  Adapters de fuentes reales.
- `src/lib/sources/utils.ts`
  Helpers de scraping, parsing y utilidades comunes.
- `src/lib/analysis`
  Reglas de interpretación del estado.
- `src/components/river`
  Experiencia visual principal.
- `src/app`
  Entrada de la app.

## Cómo agregar una nueva fuente

1. Crear un adapter nuevo en `src/lib/sources/adapters`.
2. Implementar `fetch()` y devolver `NormalizedObservation[]`.
3. Definir `confidence` y `derivation` de forma conservadora.
4. Registrar el adapter en `src/lib/sources/index.ts`.
5. Verificar que, si la fuente falla, la app siga respondiendo.

## Reglas para adapters

- Usar `try/catch` a nivel de adapter si hace falta aislar parseos frágiles.
- Si una página cambia y no se puede parsear con seguridad, devolver error o cero observaciones.
- No transformar una fuente incierta en una observación “high/direct”.
- Incluir `raw` cuando ayude a depurar el origen.

## Reglas para UI

- Todo texto visible debe estar en español.
- El estado “no hay datos confiables disponibles en este momento” debe preservarse.
- No agregar vistas secundarias públicas salvo que aporten valor claro.
- Mantener el foco en la escena full-screen y la información esencial en los márgenes.

## Pull requests

Un buen PR debería incluir:

- Qué cambió.
- Qué fuente o comportamiento se mejoró.
- Qué riesgo introduce.
- Resultado de `npm run typecheck`.
- Resultado de `npm run build`.

## Issues útiles

Son especialmente bienvenidos:

- Nuevos adapters oficiales.
- Correcciones de parsing por cambios en sitios públicos.
- Mejores reglas de priorización entre fuentes reales.
- Mejoras de accesibilidad o rendimiento.
