// src/app/(dashboard)/admin/livres/page.jsx
"use client";

import { useEffect, useState } from "react";
import Modal from "@/components/admin/Modal";
import DataTable from "@/components/admin/DataTable";

const FILE_TYPES = [
  { value: "pdf", label: "PDF" },
  { value: "audio", label: "Audio" },
];

export default function AdminLivresPage() {
  const [books, setBooks] = useState([]);
  const [categories, setCategories] = useState([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState("");
  const [filterCat, setFilterCat] = useState("");
  const [filterType, setFilterType] = useState("");
  const [modalOpen, setModalOpen] = useState(false);
  const [editing, setEditing] = useState(null);
  const [error, setError] = useState("");
  const [submitting, setSubmitting] = useState(false);
  const [uploading, setUploading] = useState(false);
  const [uploadedFile, setUploadedFile] = useState(null);

  async function loadAll() {
    setLoading(true);
    const params = new URLSearchParams();
    if (search) params.set("search", search);
    if (filterCat) params.set("categoryId", filterCat);
    if (filterType) params.set("type", filterType);

    const [booksRes, catsRes] = await Promise.all([
      fetch(`/api/admin/books?${params}`),
      fetch("/api/admin/categories"),
    ]);
    const booksData = await booksRes.json();
    const catsData = await catsRes.json();
    setBooks(booksData.books || []);
    setCategories(catsData.categories || []);
    setLoading(false);
  }

  useEffect(() => {
    loadAll();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [filterCat, filterType]);

  function openCreate() {
    setEditing(null);
    setUploadedFile(null);
    setError("");
    setModalOpen(true);
  }

  function openEdit(book) {
    setEditing(book);
    setUploadedFile({ url: book.fileUrl, type: book.fileType });
    setError("");
    setModalOpen(true);
  }

  async function handleUpload(e) {
    const file = e.target.files?.[0];
    if (!file) return;
    setError("");
    setUploading(true);
    const formData = new FormData();
    formData.append("file", file);
    const res = await fetch("/api/admin/upload", { method: "POST", body: formData });
    const data = await res.json();
    setUploading(false);
    if (!res.ok) {
      setError(data.error || "Erreur d'upload.");
      return;
    }
    setUploadedFile({
      url: data.url,
      type: data.type.startsWith("audio/") ? "audio" : "pdf",
      filename: data.filename,
    });
  }

  async function handleSubmit(e) {
    e.preventDefault();
    setError("");
    if (!uploadedFile) {
      setError("Veuillez téléverser un fichier.");
      return;
    }
    setSubmitting(true);
    const formData = new FormData(e.target);
    const payload = {
      title: formData.get("title"),
      author: formData.get("author"),
      description: formData.get("description"),
      categoryId: formData.get("categoryId"),
      fileUrl: uploadedFile.url,
      fileType: uploadedFile.type,
      price: Number(formData.get("price")) || 0,
      isFree: formData.get("isFree") === "on",
      isPublished: formData.get("isPublished") === "on",
    };

    const url = editing ? `/api/admin/books/${editing._id}` : "/api/admin/books";
    const method = editing ? "PATCH" : "POST";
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
    loadAll();
  }

  async function handleDelete(book) {
    if (!confirm(`Supprimer "${book.title}" ?`)) return;
    const res = await fetch(`/api/admin/books/${book._id}`, { method: "DELETE" });
    if (res.ok) loadAll();
    else alert("Erreur lors de la suppression.");
  }

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h1 className="text-2xl font-bold text-slate-800">Livres</h1>
          <p className="text-sm text-slate-500">{books.length} livre(s)</p>
        </div>
        <button
          onClick={openCreate}
          className="w-full rounded-lg bg-blue-600 px-4 py-2 text-sm font-medium text-white hover:bg-blue-700 sm:w-auto"
        >
          + Nouveau livre
        </button>
      </div>

      {/* Filtres */}
      <div className="flex flex-col gap-3 sm:flex-row">
        <input
          type="text"
          placeholder="Rechercher titre ou auteur..."
          value={search}
          onChange={(e) => setSearch(e.target.value)}
          onKeyDown={(e) => e.key === "Enter" && loadAll()}
          className="flex-1 rounded-lg border border-slate-300 px-4 py-2 text-sm text-slate-900 placeholder:text-slate-400 focus:border-blue-500 focus:outline-none"
        />
        <select
          value={filterCat}
          onChange={(e) => setFilterCat(e.target.value)}
          className="rounded-lg border border-slate-300 px-4 py-2 text-sm text-slate-900"
        >
          <option value="">Toutes catégories</option>
          {categories.map((c) => (
            <option key={c._id} value={c._id}>{c.name}</option>
          ))}
        </select>
        <select
          value={filterType}
          onChange={(e) => setFilterType(e.target.value)}
          className="rounded-lg border border-slate-300 px-4 py-2 text-sm text-slate-900"
        >
          <option value="">Tous types</option>
          {FILE_TYPES.map((t) => (
            <option key={t.value} value={t.value}>{t.label}</option>
          ))}
        </select>
        <button onClick={loadAll} className="rounded-lg text-black border border-slate-300 px-4 py-2 text-sm hover:bg-slate-50">
          Rechercher
        </button>
      </div>

      {/* Table */}
      {loading ? (
        <div className="flex h-40 items-center justify-center">
          <div className="h-8 w-8 animate-spin rounded-full border-4 border-blue-600 border-t-transparent" />
        </div>
      ) : (
        <DataTable
          columns={[
            { key: "title", label: "Titre" },
            { key: "author", label: "Auteur" },
            { key: "categoryName", label: "Catégorie" },
            {
              key: "fileType",
              label: "Type",
              render: (row) => (
                <span className={`rounded-full px-2 py-1 text-xs font-medium ${row.fileType === "pdf" ? "bg-red-100 text-red-700" : "bg-purple-100 text-purple-700"}`}>
                  {row.fileType === "pdf" ? "📄 PDF" : "🎧 Audio"}
                </span>
              ),
            },
            {
              key: "price",
              label: "Prix",
              render: (row) => row.isFree ? <span className="text-green-600 font-medium">Gratuit</span> : `${row.price.toLocaleString()} FCFA`,
            },
            {
              key: "isPublished",
              label: "Statut",
              render: (row) => (
                <span className={`rounded-full px-2 py-1 text-xs font-medium ${row.isPublished ? "bg-green-100 text-green-700" : "bg-slate-100 text-slate-600"}`}>
                  {row.isPublished ? "Publié" : "Brouillon"}
                </span>
              ),
            },
            {
              key: "actions",
              label: "Actions",
              render: (row) => (
                <div className="flex gap-2">
                  <button onClick={() => openEdit(row)} className="rounded px-2 py-1 text-xs font-medium text-blue-600 hover:bg-blue-50">
                    ✏️
                  </button>
                  <button onClick={() => handleDelete(row)} className="rounded px-2 py-1 text-xs font-medium text-red-600 hover:bg-red-50">
                    🗑️
                  </button>
                </div>
              ),
            },
          ]}
          data={books}
          emptyMessage="Aucun livre. Ajoutez le premier !"
          mobileCardRender={(row) => (
            <div className="space-y-3">
              <div className="flex items-start justify-between gap-3">
                <div className="min-w-0 flex-1">
                  <p className="truncate text-sm font-semibold text-slate-900">{row.title}</p>
                  <p className="truncate text-xs text-slate-500">{row.author} • {row.categoryName}</p>
                </div>
                <span className={`rounded-full px-2 py-1 text-xs font-medium ${row.fileType === "pdf" ? "bg-red-100 text-red-700" : "bg-purple-100 text-purple-700"}`}>
                  {row.fileType === "pdf" ? "📄" : "🎧"}
                </span>
              </div>
              <div className="flex justify-between text-xs">
                <span className="font-medium text-slate-700">
                  {row.isFree ? "🟢 Gratuit" : `${row.price.toLocaleString()} FCFA`}
                </span>
                <span className={row.isPublished ? "text-green-600" : "text-slate-500"}>
                  {row.isPublished ? "Publié" : "Brouillon"}
                </span>
              </div>
              <div className="flex gap-2 border-t border-slate-100 pt-3">
                <button onClick={() => openEdit(row)} className="flex-1 rounded-lg bg-blue-50 px-3 py-2 text-xs font-medium text-blue-700 hover:bg-blue-100">
                  ✏️ Modifier
                </button>
                <button onClick={() => handleDelete(row)} className="flex-1 rounded-lg bg-red-50 px-3 py-2 text-xs font-medium text-red-700 hover:bg-red-100">
                  🗑️ Supprimer
                </button>
              </div>
            </div>
          )}
        />
      )}

      {/* Modal */}
      <Modal isOpen={modalOpen} onClose={() => setModalOpen(false)} title={editing ? "Modifier le livre" : "Nouveau livre"}>
        {error && <p className="mb-4 rounded bg-red-50 p-3 text-sm text-red-600">{error}</p>}
        <form onSubmit={handleSubmit} className="space-y-4">
          <div>
            <label className="block text-sm font-medium text-slate-700">Titre</label>
            <input name="title" defaultValue={editing?.title || ""} required className="mt-1 block w-full rounded-md border border-slate-300 px-3 py-2 text-sm text-slate-900" />
          </div>
          <div>
            <label className="block text-sm font-medium text-slate-700">Auteur</label>
            <input name="author" defaultValue={editing?.author || ""} required className="mt-1 block w-full rounded-md border border-slate-300 px-3 py-2 text-sm text-slate-900" />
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
            <textarea name="description" defaultValue={editing?.description || ""} rows={2} className="mt-1 block w-full rounded-md border border-slate-300 px-3 py-2 text-sm text-slate-900" />
          </div>
          <div>
            <label className="block text-sm font-medium text-slate-700">Fichier (PDF ou audio)</label>
            <input type="file" accept=".pdf,audio/*" onChange={handleUpload} className="mt-1 block w-full text-sm text-slate-900" />
            {uploading && <p className="mt-1 text-xs text-blue-600">Téléversement...</p>}
            {uploadedFile && (
              <p className="mt-1 text-xs text-green-600">
                ✅ {uploadedFile.filename || uploadedFile.url} ({uploadedFile.type})
              </p>
            )}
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
            <button type="button" onClick={() => setModalOpen(false)} className="rounded-lg border border-slate-300 px-4 py-2 text-sm hover:bg-slate-50">Annuler</button>
            <button type="submit" disabled={submitting || uploading} className="rounded-lg bg-blue-600 px-4 py-2 text-sm font-medium text-black hover:bg-blue-700 disabled:opacity-50">
              {submitting ? "..." : editing ? "Enregistrer" : "Créer"}
            </button>
          </div>
        </form>
      </Modal>
    </div>
  );
}