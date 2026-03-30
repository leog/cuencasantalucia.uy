export default function Loading() {
  return (
    <main className="mx-auto flex min-h-screen max-w-[1400px] flex-col gap-6 px-4 py-6 sm:px-6 lg:px-8 lg:py-8">
      <div className="glass-strong animate-pulse rounded-[28px] p-8">
        <div className="h-4 w-40 rounded-full bg-white/10" />
        <div className="mt-6 h-16 max-w-3xl rounded-[24px] bg-white/10" />
        <div className="mt-6 h-8 max-w-2xl rounded-full bg-white/8" />
      </div>
      <div className="grid gap-6 xl:grid-cols-2">
        <div className="glass rounded-[28px] p-8">
          <div className="h-4 w-48 rounded-full bg-white/10" />
          <div className="mt-6 h-48 rounded-[24px] bg-white/8" />
        </div>
        <div className="glass rounded-[28px] p-8">
          <div className="h-4 w-48 rounded-full bg-white/10" />
          <div className="mt-6 h-48 rounded-[24px] bg-white/8" />
        </div>
      </div>
    </main>
  );
}
