"use client";

type ErrorProps = {
  error: Error & { digest?: string };
  reset: () => void;
};

export default function Error({ error, reset }: ErrorProps) {
  return (
    <main className="mx-auto flex min-h-screen max-w-[900px] items-center px-4 py-8">
      <div className="glass-strong w-full rounded-[32px] p-8 sm:p-10">
        <p className="text-xs uppercase tracking-[0.32em] text-rose-200/70">Panel no disponible</p>
        <h1 className="mt-4 text-4xl font-semibold tracking-tight text-white">
          No se pudo renderizar el monitor de la cuenca.
        </h1>
        <p className="mt-5 text-base leading-7 text-slate-300">
          Falló una etapa de ingesta o análisis antes de completar la página. Esta pantalla se mantiene simple para que el problema sea evidente durante operación y mantenimiento.
        </p>
        <div className="mt-6 rounded-[24px] border border-rose-300/12 bg-rose-300/8 p-4 text-sm text-slate-200">
          {error.message}
        </div>
        <button
          type="button"
          onClick={reset}
          className="mt-8 rounded-full border border-white/12 bg-white/8 px-5 py-3 text-sm text-white transition hover:bg-white/12"
        >
          Reintentar
        </button>
      </div>
    </main>
  );
}
