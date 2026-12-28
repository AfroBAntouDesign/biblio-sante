// src/app/(dashboard)/mes-achats/page.jsx
"use client";

import { useEffect, useState } from "react";
import Link from "next/link";

export default function MesAchatsPage() {
  const [purchases, setPurchases] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetch("/api/client/purchases")
      .then((r) => r.json())
      .then((d) => {
        setPurchases(d.purchases || []);
        setLoading(false);
      });
  }, []);

  if (loading) {
    return (
      <div className="flex h-40 items-center justify-center">
        <div className="h-8 w-8 animate-spin rounded-full border-4 border-blue-600 border-t-transparent" />
      </div>
    );
  }

  const books = purchases.filter((p) => p.itemType === "book");
  const formations = purchases.filter((p) => p.itemType === "formation");

  return (
    <div className="space-y-8">
      <div>
        <h1 className="text-2xl font-bold text-slate-800">Mes achats</h1>
        <p className="text-sm text-slate-500">Vos contenus achetés et gratuits</p>
      </div>

      {/* Livres */}
      <section>
        <h2 className="mb-3 text-lg font-semibold text-slate-800">
          📚 Livres ({books.length})
        </h2>
        {books.length === 0 ? (
          <p className="rounded-xl border border-dashed border-slate-300 bg-white p-6 text-center text-sm text-slate-500">
            Aucun livre acheté. <Link href="/livres" className="text-blue-600 hover:underline">Explorer la bibliothèque</Link>
          </p>
        ) : (
          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
            {books.map((p) => (
              <Link
                key={p._id}
                href={`/lecture/${p.itemId}`}
                className="group overflow-hidden rounded-xl border border-slate-200 bg-white shadow-sm transition hover:shadow-md"
              >
                <div className="flex h-32 items-center justify-center bg-gradient-to-br from-blue-500 to-indigo-600 text-white">
                  <span className="text-4xl">{p.fileType === "audio" ? "🎧" : "📄"}</span>
                </div>
                <div className="p-4">
                  <p className="truncate font-semibold text-slate-900">{p.title}</p>
                  <p className="mt-1 text-xs text-slate-500">
                    Acheté le {new Date(p.paidAt).toLocaleDateString("fr-FR")}
                  </p>
                  <p className="mt-2 text-xs font-medium text-blue-600 group-hover:underline">
                    Ouvrir le lecteur →
                  </p>
                </div>
              </Link>
            ))}
          </div>
        )}
      </section>

      {/* Formations */}
      <section>
        <h2 className="mb-3 text-lg font-semibold text-slate-800">
          🎓 Formations ({formations.length})
        </h2>
        {formations.length === 0 ? (
          <p className="rounded-xl border border-dashed border-slate-300 bg-white p-6 text-center text-sm text-slate-500">
            Aucune formation achetée. <Link href="/formations" className="text-blue-600 hover:underline">Explorer les formations</Link>
          </p>
        ) : (
          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
            {formations.map((p) => (
              <Link
                key={p._id}
                href={`/apprentissage/${p.itemId}`}
                className="group overflow-hidden rounded-xl border border-slate-200 bg-white shadow-sm transition hover:shadow-md"
              >
                <div className="flex h-32 items-center justify-center bg-gradient-to-br from-purple-500 to-pink-600 text-white">
                  <span className="text-4xl">🎓</span>
                </div>
                <div className="p-4">
                  <p className="truncate font-semibold text-slate-900">{p.title}</p>
                  <p className="mt-1 text-xs text-slate-500">{p.stepsCount} étape(s)</p>
                  <p className="mt-2 text-xs font-medium text-purple-600 group-hover:underline">
                    Commencer →
                  </p>
                </div>
              </Link>
            ))}
          </div>
        )}
      </section>
    </div>
  );
}