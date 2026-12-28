// src/app/(dashboard)/admin/formations/page.jsx
"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import Modal from "@/components/admin/Modal";
import DataTable from "@/components/admin/DataTable";

const UNLOCK_MODES = [
  { value: "AUTO", label: "Automatique (fin de l'étape)" },
  { value: "QCM", label: "Après réussite QCM" },
  { value: "FREE", label: "Accès libre" },
];

export default function AdminFormationsPage() {
  const [formations, setFormations] = useState([]);
  const [categories, setCategories] = useState([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState("");
  const [filterCat, setFilterCat] = useState("");
  const [modalOpen, setModalOpen] = useState(false);
  const [editing, setEditing] = useState(null);
  const [error, setError] = useState("");
  const [submitting, setSubmitting] = useState(false);

  async function loadAll() {
    setLoading(true);
    const params = new URLSearchParams();
    if (search) params.set("search", search);
    if (filterCat) params.set("categoryId", filterCat);
    const [fRes, cRes] = await Promise.all([
      fetch(`/api/admin/formations?${params}`),
      fetch("/api/admin/categories"),
    ]);
    const fData = await fRes.json();
    const cData = await cRes.json();
    setFormations(fData.formations || []);
    setCategories(cData.categories || []);
    setLoading(false);
  }

  useEffect(() => {
    loadAll();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [filterCat]);

  function openCreate() {
    setEditing(null);
    setError("");
    setModalOpen(true);
  }

  function openEdit(f) {
    setEditing(f);
    setError("");
    setModalOpen(true);
  }

  async function handleSubmit(e) {
    e.preventDefault();
    setError("");
    setSubmitting(true);
    const formData = new FormData(e.target);
    const payload = {
      title: formData.get("title"),
      description: formData.get("description"),
      categoryId: formData.get("categoryId"),
      price: Number(formData.get("price")) || 0,
      isFree: formData.get("isFree") === "on",
      isPublished: formData.get("isPublished") === "on",
      unlockMode: formData.get("unlockMode"),
    };
    const url = editing ? `/api/admin/formations/${editing._id}` : "/api/admin/formations";
    const method = editing ? "PATCH" : "POST";
    const res = await fetch(url, { method, headers: { "Content-Type": "application/json" }, body: JSON.stringify(payload) });
    const data = await res.json();
    setSubmitting(false);
    if (!res.ok) { setError(data.error || "Erreur."); return; }
    setModalOpen(false);
    loadAll();
  }

  async function handleDelete(f) {
    if (!confirm(`Supprimer "${f.title}" et toutes ses étapes ?`)) return;
    const res = await fetch(`/api/admin/formations/${f._id}`, { method: "DELETE" });
    if (res.ok) loadAll();
    else alert("Erreur lors de la suppression.");
  }

  return (
    <div className="space-y-6">
      <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h1 className="text-2xl font-bold text-slate-800">Formations</h1>
          <p className="text-sm text-slate-500">{formations.length} formation(s)</p>
        </div>
        <button onClick={openCreate} className="w-full rounded-lg bg-blue-600 px-4 py-2 text-sm font-medium text-white hover:bg-blue-700 sm:w-auto">
          + Nouvelle formation
        </button>
      </div>

      <div className="flex flex-col gap-3 sm:flex-row">
        <input type="text" placeholder="Rechercher une formation..." value={search} onChange={(e) => setSearch(e.target.value)} onKeyDown={(e) => e.key === "Enter" && loadAll()} className="flex-1 rounded-lg border border-slate-300 px-4 py-2 text-sm text-slate-900 placeholder:text-slate-400 focus:border-blue-500 focus:outline-none" />
        <select value={filterCat} onChange={(e) => setFilterCat(e.target.value)} className="rounded-lg border border-slate-300 px-4 py-2 text-sm text-slate-900">
          <option value="">Toutes catégories</option>
          {categories.map((c) => <option key={c._id} value={c._id}>{c.name}</option>)}
        </select>
        <button onClick={loadAll} className="rounded-lg border border-slate-300 px-4 py-2 text-sm hover:bg-slate-50">Rechercher</button>
      </div>

      {loading ? (
        <div className="flex h-40 items-center justify-center"><div className="h-8 w-8 animate-spin rounded-full border-4 border-blue-600 border-t-transparent" /></div>
      ) : (
        <DataTable
          columns={[
            { key: "title", label: "Titre" },
            { key: "categoryName", label: "Catégorie" },
            { key: "stepsCount", label: "Étapes", render: (r) => <span className="font-medium">{r.stepsCount}</span> },
            { key: "price", label: "Prix", render: (r) => r.isFree ? <span className="font-medium text-green-600">Gratuit</span> : `${r.price.toLocaleString()} FCFA` },
            { key: "isPublished", label: "Statut", render: (r) => <span className={`rounded-full px-2 py-1 text-xs font-medium ${r.isPublished ? "bg-green-100 text-green-700" : "bg-slate-100 text-slate-600"}`}>{r.isPublished ? "Publié" : "Brouillon"}</span> },
            {
              key: "actions",
              label: "Actions",
              render: (r) => (
                <div className="flex gap-2">
                  <Link href={`/admin/formations/${r._id}`} className="rounded px-2 py-1 text-xs font-medium text-blue-600 hover:bg-blue-50">📝 Étapes</Link>
                  <button onClick={() => openEdit(r)} className="rounded px-2 py-1 text-xs font-medium text-slate-600 hover:bg-slate-50">✏️</button>
                  <button onClick={() => handleDelete(r)} className="rounded px-2 py-1 text-xs font-medium text-red-600 hover:bg-red-50">🗑️</button>
                </div>
              ),
            },
          ]}
          data={formations}
          emptyMessage="Aucune formation. Créez la première !"
          mobileCardRender={(r) => (
            <div className="space-y-3">
              <div className="flex items-start justify-between gap-2">
                <div className="min-w-0 flex-1">
                  <p className="truncate text-sm font-semibold text-slate-900">{r.title}</p>
                  <p className="truncate text-xs text-slate-500">{r.categoryName} • {r.stepsCount} étape(s)</p>
                </div>
                <span className={`rounded-full px-2 py-1 text-xs font-medium ${r.isPublished ? "bg-green-100 text-green-700" : "bg-slate-100 text-slate-600"}`}>{r.isPublished ? "Publié" : "Brouillon"}</span>
              </div>
              <div className="text-xs font-medium text-slate-700">{r.isFree ? "🟢 Gratuit" : `${r.price.toLocaleString()} FCFA`}</div>
              <div className="flex gap-2 border-t border-slate-100 pt-3">
                <Link href={`/admin/formations/${r._id}`} className="flex-1 rounded-lg bg-blue-50 px-3 py-2 text-center text-xs font-medium text-blue-700">📝 Étapes</Link>
                <button onClick={() => openEdit(r)} className="flex-1 rounded-lg bg-slate-50 px-3 py-2 text-xs font-medium text-slate-700">✏️ Modifier</button>
                <button onClick={() => handleDelete(r)} className="rounded-lg bg-red-50 px-3 py-2 text-xs font-medium text-red-700">🗑️</button>
              </div>
            </div>
          )}
        />
      )}

      <Modal isOpen={modalOpen} onClose={() => setModalOpen(false)} title={editing ? "Modifier la formation" : "Nouvelle formation"}>
        {error && <p className="mb-4 rounded bg-red-50 p-3 text-sm text-red-600">{error}</p>}
        <form onSubmit={handleSubmit} className="space-y-4">
          <div>
            <label className="block text-sm font-medium text-slate-700">Titre</label>
            <input name="title" defaultValue={editing?.title || ""} required className="mt-1 block w-full rounded-md border border-slate-300 px-3 py-2 text-sm text-slate-900" />
          </div>
          <div>
            <label className="block text-sm font-medium text-slate-700">Catégorie</label>
            <select name="categoryId" defaultValue={editing?.categoryId || ""} required className="mt-1 block w-full rounded-md border border-slate-300 px-3 py-2 text-sm text-slate-900">
              <option value="">Sélectionner...</option>
              {categories.map((c) => <option key={c._id} value={c._id}>{c.name}</option>)}
            </select>
          </div>
          <div>
            <label className="block text-sm font-medium text-slate-700">Description</label>
            <textarea name="description" defaultValue={editing?.description || ""} rows={3} className="mt-1 block w-full rounded-md border border-slate-300 px-3 py-2 text-sm text-slate-900" />
          </div>
          <div>
            <label className="block text-sm font-medium text-slate-700">Mode de déblocage</label>
            <select name="unlockMode" defaultValue={editing?.unlockMode || "AUTO"} className="mt-1 block w-full rounded-md border border-slate-300 px-3 py-2 text-sm text-slate-900">
              {UNLOCK_MODES.map((m) => <option key={m.value} value={m.value}>{m.label}</option>)}
            </select>
          </div>
          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="block text-sm font-medium text-slate-700">Prix (FCFA)</label>
              <input name="price" type="number" min="0" defaultValue={editing?.price || 0} className="mt-1 block w-full rounded-md border border-slate-300 px-3 py-2 text-sm text-slate-900" />
            </div>
            <div className="flex flex-col justify-end gap-2">
              <label className="flex items-center gap-2 text-sm text-slate-700">
                <input name="isFree" type="checkbox" defaultChecked={editing?.isFree} /> Gratuit
              </label>
              <label className="flex items-center gap-2 text-sm text-slate-700">
                <input name="isPublished" type="checkbox" defaultChecked={editing?.isPublished} /> Publier
              </label>
            </div>
          </div>
          <div className="flex justify-end gap-2 pt-4">
            <button type="button" onClick={() => setModalOpen(false)} className="rounded-lg border border-slate-300 px-4 py-2 text-sm">Annuler</button>
            <button type="submit" disabled={submitting} className="rounded-lg bg-blue-600 px-4 py-2 text-sm font-medium text-white hover:bg-blue-700 disabled:opacity-50">
              {submitting ? "..." : editing ? "Enregistrer" : "Créer"}
            </button>
          </div>
        </form>
      </Modal>
    </div>
  );
}