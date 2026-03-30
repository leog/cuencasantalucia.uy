# cuencasantalucia.uy

Monitor visual del estado hídrico de la cuenca del río Santa Lucía en Uruguay, construido con `Next.js`, `App Router`, `TypeScript` y `Tailwind CSS`.

## Stack

- `Next.js 15`
- `React 18`
- `TypeScript`
- `Tailwind CSS v4`

## Fuentes activas

El proyecto usa únicamente adapters reales en `src/lib/sources/adapters`:

- `OSE: situación metropolitana`
- `DINAGUA: portal hidrológico oficial`
- `INUMET: boletín pluviométrico`
- `INUMET: precipitación horaria`

Si ninguna fuente real entrega observaciones utilizables, la interfaz muestra:

`No hay datos confiables disponibles en este momento.`

## Desarrollo local

```bash
npm install
npm run dev
```

Verificación:

```bash
npm run typecheck
npm run build
```

## GitHub

Con el repositorio ya inicializado, el flujo típico es:

```bash
git add .
git commit -m "Initial commit"
git branch -M main
git remote add origin git@github.com:TU_USUARIO/cuencasantalucia.uy.git
git push -u origin main
```

## Vercel

1. Importar el repositorio desde GitHub en Vercel.
2. Framework preset: `Next.js`.
3. Build command: `next build`
4. Output command: dejar el valor por defecto.
5. Agregar el dominio `cuencasantalucia.uy`.

No requiere variables de entorno para arrancar en su estado actual.

## Notas de producción

- `.next`, `node_modules` y artefactos locales ya están ignorados en `.gitignore`.
- `metadataBase` está configurado para `https://cuencasantalucia.uy`.
- El sitio usa una portada única y no expone páginas auxiliares públicas.
