// src/app/(dashboard)/livres/page.jsx
"use client";

import { useEffect, useState } from "react";
import Link from "next/link";

export default function LivresPage() {
  const [books, setBooks] = useState([]);
  const [categories, setCategories] = useState([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState("");
  const [filterCat, setFilterCat] = useState("");
  const [filterType, setFilterType] = useState("");
  const [filterFree, setFilterFree] = useState("");

  async function load() {
    setLoading(true);
    const params = new URLSearchParams();
    if (search) params.set("search", search);
    if (filterCat) params.set("categoryId", filterCat);
    if (filterType) params.set("type", filterType);
    if (filterFree) params.set("free", filterFree);
    const res = await fetch(`/api/public/books?${params}`);
    const data = await res.json();
    setBooks(data.books || []);
    setLoading(false);
  }

  useEffect(() => {
    fetch("/api/public/categories").then((r) => r.json()).then((d) => setCategories(d.categories || []));
  }, []);

  useEffect(() => { load(); /* eslint-disable-next-line */ }, [filterCat, filterType, filterFree]);

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-3xl font-bold text-slate-800">Bibliothèque</h1>
        <p className="mt-1 text-slate-500">{books.length} livre(s) disponible(s)</p>
      </div>

      {/* Filtres */}
      <div className="flex flex-col gap-3 sm:flex-row">
        <input
          type="text"
          placeholder="Rechercher titre ou auteur..."
          value={search}
          onChange={(e) => setSearch(e.target.value)}
          onKeyDown={(e) => e.key === "Enter" && load()}
          className="flex-1 rounded-lg border border-slate-300 px-4 py-2 text-sm text-slate-900 placeholder:text-slate-400 focus:border-blue-500 focus:outline-none"
        />
        <select value={filterCat} onChange={(e) => setFilterCat(e.target.value)} className="rounded-lg border border-slate-300 px-4 py-2 text-sm text-slate-900">
          <option value="">Toutes catégories</option>
          {categories.map((c) => <option key={c._id} value={c._id}>{c.name}</option>)}
        </select>
        <select value={filterType} onChange={(e) => setFilterType(e.target.value)} className="rounded-lg border border-slate-300 px-4 py-2 text-sm text-slate-900">
          <option value="">Tous formats</option>
          <option value="pdf">PDF</option>
          <option value="audio">Audio</option>
        </select>
        <select value={filterFree} onChange={(e) => setFilterFree(e.target.value)} className="rounded-lg border border-slate-300 px-4 py-2 text-sm text-slate-900">
          <option value="">Tous prix</option>
          <option value="true">Gratuits</option>
        </select>
        <button onClick={load} className="rounded-lg bg-blue-600 px-4 py-2 text-sm font-medium text-white hover:bg-blue-700">Rechercher</button>
      </div>

      {/* Grille */}
      {loading ? (
        <div className="flex h-40 items-center justify-center"><div className="h-8 w-8 animate-spin rounded-full border-4 border-blue-600 border-t-transparent" /></div>
      ) : books.length === 0 ? (
        <div className="rounded-xl border border-dashed border-slate-300 bg-white p-12 text-center text-slate-500">
          Aucun livre trouvé.
        </div>
      ) : (
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
          {books.map((b) => (
            <Link
              key={b._id}
              href={`/livres/${b._id}`}
              className="group overflow-hidden rounded-xl border border-slate-200 bg-white shadow-sm transition hover:shadow-md"
            >
              <div className="flex h-40 items-center justify-center bg-gradient-to-br from-blue-500 to-indigo-600 text-white">
                <span className="text-5xl">{b.fileType === "audio" ? "🎧" : "📄"}</span>
              </div>
              <div className="p-4">
                <p className="truncate font-semibold text-slate-900">{b.title}</p>
                <p className="truncate text-xs text-slate-500">{b.author}</p>
                <span className="mt-2 inline-block rounded-full bg-slate-100 px-2 py-0.5 text-xs text-slate-600">
                  {b.categoryName}
                </span>
                <div className="mt-3 flex items-center justify-between">
                  {b.isFree ? (
                    <span className="rounded-full bg-green-100 px-2 py-1 text-xs font-medium text-green-700">Gratuit</span>
                  ) : (
                    <span className="text-sm font-semibold text-slate-900">{b.price.toLocaleString()} FCFA</span>
                  )}
                  <span className="text-xs text-blue-600 group-hover:underline">Voir →</span>
                </div>
              </div>
            </Link>
          ))}
        </div>
      )}
    </div>
  );
}