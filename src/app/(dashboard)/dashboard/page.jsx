// src/app/(dashboard)/dashboard/page.jsx
"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { useSession } from "next-auth/react";

export default function ClientDashboardPage() {
  const { data: session } = useSession();
  const [purchases, setPurchases] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetch("/api/client/purchases")
      .then((r) => r.json())
      .then((d) => {
        setPurchases(d.purchases || []);
        setLoading(false);
      })
      .catch(() => setLoading(false));
  }, []);

  const books = purchases.filter((p) => p.itemType === "book");
  const formations = purchases.filter((p) => p.itemType === "formation");

  return (
    <div className="space-y-8">
      {/* Header */}
      <div className="rounded-2xl bg-gradient-to-r from-blue-600 to-indigo-700 p-8 text-white shadow-lg">
        <p className="text-sm font-medium text-blue-100">Tableau de bord</p>
        <h1 className="mt-1 text-3xl font-bold">
          Bonjour, {session?.user?.name || "Utilisateur"} 👋
        </h1>
        <p className="mt-2 text-sm text-blue-100">
          Bienvenue sur votre espace personnel BIBLIO SANTÉ.
        </p>
      </div>

      {/* KPIs personnels */}
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
        <div className="rounded-xl border border-slate-200 bg-white p-6 shadow-sm">
          <p className="text-sm text-slate-500">Mes livres</p>
          <p className="mt-2 text-3xl font-bold text-slate-900">{books.length}</p>
        </div>
        <div className="rounded-xl border border-slate-200 bg-white p-6 shadow-sm">
          <p className="text-sm text-slate-500">Mes formations</p>
          <p className="mt-2 text-3xl font-bold text-slate-900">{formations.length}</p>
        </div>
        <div className="rounded-xl border border-slate-200 bg-white p-6 shadow-sm">
          <p className="text-sm text-slate-500">Rôle</p>
          <p className="mt-2 text-lg font-bold text-slate-900">
            {session?.user?.role || "—"}
          </p>
        </div>
      </div>

      {/* Actions rapides */}
      <div>
        <h2 className="mb-3 text-lg font-semibold text-slate-800">Explorer</h2>
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
          <Link
            href="/livres"
            className="group flex items-center gap-4 rounded-xl border border-slate-200 bg-white p-5 transition hover:border-blue-300 hover:shadow-md"
          >
            <div className="flex h-12 w-12 items-center justify-center rounded-lg bg-blue-50 text-2xl">📚</div>
            <div className="flex-1">
              <p className="font-semibold text-slate-800">Bibliothèque</p>
              <p className="text-xs text-slate-500">Livres PDF et audio</p>
            </div>
            <span className="text-slate-400 group-hover:text-blue-600">→</span>
          </Link>
          <Link
            href="/formations"
            className="group flex items-center gap-4 rounded-xl border border-slate-200 bg-white p-5 transition hover:border-blue-300 hover:shadow-md"
          >
            <div className="flex h-12 w-12 items-center justify-center rounded-lg bg-purple-50 text-2xl">🎓</div>
            <div className="flex-1">
              <p className="font-semibold text-slate-800">Formations</p>
              <p className="text-xs text-slate-500">Parcours vidéo par étapes</p>
            </div>
            <span className="text-slate-400 group-hover:text-blue-600">→</span>
          </Link>
        </div>
      </div>

      {/* Derniers achats */}
      {!loading && purchases.length > 0 && (
        <div>
          <div className="mb-3 flex items-center justify-between">
            <h2 className="text-lg font-semibold text-slate-800">Derniers achats</h2>
            <Link href="/mes-achats" className="text-sm font-medium text-blue-600 hover:underline">
              Voir tout →
            </Link>
          </div>
          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
            {purchases.slice(0, 3).map((p) => (
              <Link
                key={p._id}
                href={p.itemType === "book" ? `/lecture/${p.itemId}` : `/apprentissage/${p.itemId}`}
                className="overflow-hidden rounded-xl border border-slate-200 bg-white shadow-sm transition hover:shadow-md"
              >
                <div className={`flex h-24 items-center justify-center text-white ${p.itemType === "book" ? "bg-gradient-to-br from-blue-500 to-indigo-600" : "bg-gradient-to-br from-purple-500 to-pink-600"}`}>
                  <span className="text-3xl">{p.itemType === "book" ? "📄" : "🎓"}</span>
                </div>
                <div className="p-4">
                  <p className="truncate text-sm font-semibold text-slate-900">{p.title}</p>
                  <p className="mt-1 text-xs text-slate-500">
                    {p.itemType === "book" ? "Livre" : `${p.stepsCount} étape(s)`}
                  </p>
                </div>
              </Link>
            ))}
          </div>
        </div>
      )}
    </div>
  );
}