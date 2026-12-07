// Temporary page body used until Dev 1 builds each page. Delete once no page uses it.
export default function PlaceholderPage({ name }: { name: string }) {
  return (
    <main className="mx-auto max-w-6xl px-4 py-16">
      <p className="text-sm text-slate-500">CE Library</p>
      <h1 className="mt-1 text-2xl font-semibold text-slate-900">{name}</h1>
      <p className="mt-2 text-slate-600">Placeholder page.</p>
    </main>
  );
}
