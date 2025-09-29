export default async function FiveStarPage() {
  // consumo desde el servidor para SSR rápido
  const res = await fetch(`${process.env.NEXT_PUBLIC_BASE_URL || ""}/api/google-reviews/latest-5star?limit=20`, { cache: "no-store" });
  const data = await res.json();
  const reviews = data?.reviews || [];

  return (
    <main className="min-h-[60vh] max-w-3xl mx-auto p-6 sm:p-10 space-y-6">
      <header className="space-y-2">
        <h1 className="text-2xl sm:text-3xl font-semibold">Últimas reseñas 5★</h1>
        <p className="text-neutral-600 text-sm">Se muestran las más recientes (hasta 20).</p>
      </header>

      <ul className="space-y-4">
        {reviews.map((r) => (
          <li key={r.id} className="rounded-2xl border border-neutral-200 bg-white p-5">
            <div className="flex items-center justify-between gap-4">
              <div className="font-medium">{r.author}</div>
              <div className="text-[#E75603] font-semibold">★★★★★</div>
            </div>
            <p className="mt-2 text-neutral-800">{r.comment || <em>(Sin comentario)</em>}</p>
            <div className="mt-2 text-xs text-neutral-500">
              {new Date(r.createTime).toLocaleString()}
            </div>
          </li>
        ))}
      </ul>
    </main>
  );
}
