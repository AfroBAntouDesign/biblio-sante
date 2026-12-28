// src/app/(dashboard)/telechargements/page.jsx
"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import {
  getOfflineBooks,
  getOfflineFormations,
  deleteBookOffline,
  deleteFormationOffline,
  getOfflineStats,
} from "@/lib/offline";

export default function TelechargementsPage() {
  const [books, setBooks] = useState([]);
  const [formations, setFormations] = useState([]);
  const [stats, setStats] = useState({ books: 0, formations: 0, totalSize: 0 });
  const [loading, setLoading] = useState(true);
  const [storageInfo, setStorageInfo] = useState(null);

  async function load() {
    const [b, f, s] = await Promise.all([
      getOfflineBooks(),
      getOfflineFormations(),
      getOfflineStats(),
    ]);
    setBooks(b);
    setFormations(f);
    setStats(s);
    setLoading(false);

    if (typeof navigator !== "undefined" && "storage" in navigator && "estimate" in navigator.storage) {
      try {
        const est = await navigator.storage.estimate();
        setStorageInfo({
          usage: est.usage,
          quota: est.quota,
          percent: est.quota ? Math.round((est.usage / est.quota) * 100) : 0,
        });
      } catch { /* ignore */ }
    }
  }

  useEffect(() => { load(); }, []);

  async function handleDeleteBook(id) {
    if (!confirm("Supprimer ce livre hors-ligne ?")) return;
    await deleteBookOffline(id);
    load();
  }

  async function handleDeleteFormation(id) {
    if (!confirm("Supprimer cette formation hors-ligne ?")) return;
    await deleteFormationOffline(id);
    load();
  }

  function formatSize(bytes) {
    if (!bytes) return "0 MB";
    if (bytes < 1024 * 1024) return `${(bytes / 1024).toFixed(0)} KB`;
    return `${(bytes / 1024 / 1024).toFixed(1)} MB`;
  }

  if (loading) {
    return (
      <div className="flex h-40 items-center justify-center">
        <div className="h-8 w-8 animate-spin rounded-full border-4 border-blue-600 border-t-transparent" />
      </div>
    );
  }

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold text-slate-800">Téléchargements</h1>
        <p className="text-sm text-slate-500">
          Vos contenus disponibles hors-ligne • {formatSize(stats.totalSize)} utilisés
        </p>
      </div>

      {/* Stockage */}
      {storageInfo && (
        <div className="rounded-xl border border-slate-200 bg-white p-6">
          <div className="mb-2 flex items-center justify-between text-sm">
            <span className="font-medium text-slate-700">Stockage navigateur utilisé</span>
            <span className="text-slate-500">
              {formatSize(storageInfo.usage)} / {formatSize(storageInfo.quota)} ({storageInfo.percent}%)
            </span>
          </div>
          <div className="h-2 overflow-hidden rounded-full bg-slate-100">
            <div
              className="h-full rounded-full bg-blue-600 transition-all"
              style={{ width: `${storageInfo.percent}%` }}
            />
          </div>
        </div>
      )}

      {/* Livres */}
      <section>
        <h2 className="mb-3 text-lg font-semibold text-slate-800">
          📚 Livres ({books.length})
        </h2>
        {books.length === 0 ? (
          <p className="rounded-xl border border-dashed border-slate-300 bg-white p-6 text-center text-sm text-slate-500">
            Aucun livre téléchargé.{" "}
            <Link href="/livres" className="text-blue-600 hover:underline">
              Explorer la bibliothèque
            </Link>
          </p>
        ) : (
          <div className="space-y-3">
            {books.map((b) => (
              <div
                key={b.id}
                className="flex items-center justify-between gap-3 rounded-xl border border-slate-200 bg-white p-4"
              >
                <div className="min-w-0 flex-1">
                  <p className="truncate font-semibold text-slate-900">{b.title}</p>
                  <p className="truncate text-xs text-slate-500">
                    {b.author} • {formatSize(b.size || 0)}
                  </p>
                </div>
                <div className="flex gap-2">
                  <Link
                    href={`/lecture/${b.id}`}
                    className="rounded-lg bg-blue-50 px-3 py-2 text-xs font-medium text-blue-700 hover:bg-blue-100"
                  >
                    Ouvrir
                  </Link>
                  <button
                    onClick={() => handleDeleteBook(b.id)}
                    className="rounded-lg bg-red-50 px-3 py-2 text-xs font-medium text-red-700 hover:bg-red-100"
                  >
                    🗑️
                  </button>
                </div>
              </div>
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
            Aucune formation téléchargée.{" "}
            <Link href="/formations" className="text-blue-600 hover:underline">
              Explorer les formations
            </Link>
          </p>
        ) : (
          <div className="space-y-3">
            {formations.map((f) => (
              <div
                key={f.id}
                className="flex items-center justify-between gap-3 rounded-xl border border-slate-200 bg-white p-4"
              >
                <div className="min-w-0 flex-1">
                  <p className="truncate font-semibold text-slate-900">{f.title}</p>
                  <p className="text-xs text-slate-500">
                    Téléchargée le{" "}
                    {f.downloadedAt
                      ? new Date(f.downloadedAt).toLocaleDateString("fr-FR")
                      : "—"}
                  </p>
                </div>
                <div className="flex gap-2">
                  <Link
                    href={`/apprentissage/${f.id}`}
                    className="rounded-lg bg-purple-50 px-3 py-2 text-xs font-medium text-purple-700 hover:bg-purple-100"
                  >
                    Ouvrir
                  </Link>
                  <button
                    onClick={() => handleDeleteFormation(f.id)}
                    className="rounded-lg bg-red-50 px-3 py-2 text-xs font-medium text-red-700 hover:bg-red-100"
                  >
                    🗑️
                  </button>
                </div>
              </div>
            ))}
          </div>
        )}
      </section>
    </div>
  );
}