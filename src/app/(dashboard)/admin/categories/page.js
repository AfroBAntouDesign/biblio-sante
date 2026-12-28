// src/app/(dashboard)/admin/categories/page.jsx
"use client";

import { useEffect, useState } from "react";
import Modal from "@/components/admin/Modal";
import DataTable from "@/components/admin/DataTable";

export default function CategoriesPage() {
  const [categories, setCategories] = useState([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState("");
  const [modalOpen, setModalOpen] = useState(false);
  const [editingCategory, setEditingCategory] = useState(null);
  const [error, setError] = useState("");
  const [submitting, setSubmitting] = useState(false);

  async function loadCategories() {
    setLoading(true);
    const params = new URLSearchParams();
    if (search) params.set("search", search);
    const res = await fetch(`/api/admin/categories?${params}`);
    const data = await res.json();
    setCategories(data.categories || []);
    setLoading(false);
  }

  useEffect(() => {
    loadCategories();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  function openCreate() {
    setEditingCategory(null);
    setError("");
    setModalOpen(true);
  }

  function openEdit(cat) {
    setEditingCategory(cat);
    setError("");
    setModalOpen(true);
  }

  async function handleSubmit(e) {
    e.preventDefault();
    setError("");
    setSubmitting(true);
    const formData = new FormData(e.target);
    const payload = {
      name: formData.get("name"),
      description: formData.get("description"),
    };

    const url = editingCategory
      ? `/api/admin/categories/${editingCategory._id}`
      : "/api/admin/categories";
    const method = editingCategory ? "PATCH" : "POST";

    const res = await fetch(url, {
      method,
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(payload),
    });
    const data = await res.json();
    setSubmitting(false);

    if (!res.ok) {
      setError(data.error || "Erreur.");
      return;
    }
    setModalOpen(false);
    loadCategories();
  }

  async function handleDelete(cat) {
    if (!confirm(`Supprimer la catégorie "${cat.name}" ?`)) return;
    const res = await fetch(`/api/admin/categories/${cat._id}`, { method: "DELETE" });
    const data = await res.json();
    if (res.ok) loadCategories();
    else alert(data.error || "Erreur lors de la suppression.");
  }

  return (
    <div className="space-y-6">
      {/* Header responsive */}
      <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h1 className="text-2xl font-bold text-slate-800">Catégories</h1>
          <p className="text-sm text-slate-500">{categories.length} catégorie(s)</p>
        </div>
        <button
          onClick={openCreate}
          className="w-full rounded-lg bg-blue-600 px-4 py-2 text-sm font-medium text-white hover:bg-blue-700 sm:w-auto"
        >
          + Nouvelle catégorie
        </button>
      </div>

      {/* Filtres responsive */}
      <div className="flex flex-col gap-3 sm:flex-row">
        <input
          type="text"
          placeholder="Rechercher une catégorie..."
          value={search}
          onChange={(e) => setSearch(e.target.value)}
          onKeyDown={(e) => e.key === "Enter" && loadCategories()}
          className="flex-1 rounded-lg border border-slate-300 px-4 py-2 text-sm text-slate-900 placeholder:text-slate-400 focus:border-blue-500 focus:outline-none"
        />
        <button
          onClick={loadCategories}
          className="rounded-lg border border-slate-300 px-4 py-2 text-sm text-slate-700 hover:bg-slate-50"
        >
          Rechercher
        </button>
      </div>

      {/* Tableau / Cartes */}
      {loading ? (
        <div className="flex h-40 items-center justify-center">
          <div className="h-8 w-8 animate-spin rounded-full border-4 border-blue-600 border-t-transparent" />
        </div>
      ) : (
        <DataTable
          columns={[
            { key: "name", label: "Nom" },
            {
              key: "description",
              label: "Description",
              render: (row) => row.description || "—",
            },
            {
              key: "createdAt",
              label: "Créée le",
              render: (row) =>
                row.createdAt ? new Date(row.createdAt).toLocaleDateString("fr-FR") : "—",
            },
            {
              key: "actions",
              label: "Actions",
              render: (row) => (
                <div className="flex gap-2">
                  <button
                    onClick={() => openEdit(row)}
                    className="rounded px-2 py-1 text-xs font-medium text-blue-600 hover:bg-blue-50"
                  >
                    ✏️ Modifier
                  </button>
                  <button
                    onClick={() => handleDelete(row)}
                    className="rounded px-2 py-1 text-xs font-medium text-red-600 hover:bg-red-50"
                  >
                    🗑️ Supprimer
                  </button>
                </div>
              ),
            },
          ]}
          data={categories}
          emptyMessage="Aucune catégorie. Créez la première !"
          mobileCardRender={(row) => (
            <div className="space-y-3">
              <div className="flex items-start justify-between gap-3">
                <div className="min-w-0 flex-1">
                  <p className="text-sm font-semibold text-slate-900">{row.name}</p>
                  {row.description && (
                    <p className="mt-1 text-xs text-slate-500">{row.description}</p>
                  )}
                </div>
                <span className="rounded-full bg-blue-50 px-2 py-1 text-xs text-blue-700">
                  📁
                </span>
              </div>
              <div className="flex justify-between text-xs text-slate-500">
                <span>Créée le</span>
                <span className="text-slate-700">
                  {row.createdAt
                    ? new Date(row.createdAt).toLocaleDateString("fr-FR")
                    : "—"}
                </span>
              </div>
              <div className="flex gap-2 border-t border-slate-100 pt-3">
                <button
                  onClick={() => openEdit(row)}
                  className="flex-1 rounded-lg bg-blue-50 px-3 py-2 text-xs font-medium text-blue-700 hover:bg-blue-100"
                >
                  ✏️ Modifier
                </button>
                <button
                  onClick={() => handleDelete(row)}
                  className="flex-1 rounded-lg bg-red-50 px-3 py-2 text-xs font-medium text-red-700 hover:bg-red-100"
                >
                  🗑️ Supprimer
                </button>
              </div>
            </div>
          )}
        />
      )}

      {/* Modal */}
      <Modal
        isOpen={modalOpen}
        onClose={() => setModalOpen(false)}
        title={editingCategory ? "Modifier la catégorie" : "Nouvelle catégorie"}
      >
        {error && (
          <p className="mb-4 rounded bg-red-50 p-3 text-sm text-red-600">{error}</p>
        )}
        <form onSubmit={handleSubmit} className="space-y-4">
          <div>
            <label className="block text-sm font-medium text-slate-700">Nom</label>
            <input
              name="name"
              defaultValue={editingCategory?.name || ""}
              required
              minLength={2}
              placeholder="Ex : Échographie"
              className="mt-1 block w-full rounded-md border border-slate-300 px-3 py-2 text-sm text-slate-900 placeholder:text-slate-400 focus:border-blue-500 focus:outline-none"
            />
          </div>
          <div>
            <label className="block text-sm font-medium text-slate-700">
              Description <span className="text-xs text-slate-400">(optionnel)</span>
            </label>
            <textarea
              name="description"
              defaultValue={editingCategory?.description || ""}
              rows={3}
              placeholder="Décrivez cette catégorie..."
              className="mt-1 block w-full rounded-md border border-slate-300 px-3 py-2 text-sm text-slate-900 placeholder:text-slate-400 focus:border-blue-500 focus:outline-none"
            />
          </div>
          <div className="flex justify-end gap-2 pt-4">
            <button
              type="button"
              onClick={() => setModalOpen(false)}
              className="rounded-lg border border-slate-300 px-4 py-2 text-sm hover:bg-slate-50"
            >
              Annuler
            </button>
            <button
              type="submit"
              disabled={submitting}
              className="rounded-lg bg-blue-600 px-4 py-2 text-sm font-medium text-white hover:bg-blue-700 disabled:opacity-50"
            >
              {submitting ? "..." : editingCategory ? "Enregistrer" : "Créer"}
            </button>
          </div>
        </form>
      </Modal>
    </div>
  );
}