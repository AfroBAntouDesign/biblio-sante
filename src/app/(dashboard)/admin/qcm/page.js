// src/app/(dashboard)/admin/qcm/page.jsx
"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import Modal from "@/components/admin/Modal";
import DataTable from "@/components/admin/DataTable";

export default function AdminQcmPage() {
  const [qcms, setQcms] = useState([]);
  const [formations, setFormations] = useState([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState("");
  const [filterFormation, setFilterFormation] = useState("");
  const [modalOpen, setModalOpen] = useState(false);
  const [editing, setEditing] = useState(null);
  const [error, setError] = useState("");
  const [submitting, setSubmitting] = useState(false);

  async function loadAll() {
    setLoading(true);
    const params = new URLSearchParams();
    if (search) params.set("search", search);
    if (filterFormation) params.set("formationId", filterFormation);
    const [qRes, fRes] = await Promise.all([
      fetch(`/api/admin/qcm?${params}`),
      fetch("/api/admin/formations"),
    ]);
    const qData = await qRes.json();
    const fData = await fRes.json();
    setQcms(qData.qcms || []);
    setFormations(fData.formations || []);
    setLoading(false);
  }

  useEffect(() => {
    loadAll();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [filterFormation]);

  function openCreate() {
    setEditing(null);
    setError("");
    setModalOpen(true);
  }

  function openEdit(q) {
    setEditing(q);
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
      formationId: formData.get("formationId"),
      passScore: Number(formData.get("passScore")) || 70,
      timeLimit: Number(formData.get("timeLimit")) || 0,
    };
    const url = editing ? `/api/admin/qcm/${editing._id}` : "/api/admin/qcm";
    const method = editing ? "PATCH" : "POST";
    const res = await fetch(url, { method, headers: { "Content-Type": "application/json" }, body: JSON.stringify(payload) });
    const data = await res.json();
    setSubmitting(false);
    if (!res.ok) { setError(data.error || "Erreur."); return; }
    setModalOpen(false);
    loadAll();
  }

  async function handleDelete(q) {
    if (!confirm(`Supprimer "${q.title}" et toutes ses questions ?`)) return;
    const res = await fetch(`/api/admin/qcm/${q._id}`, { method: "DELETE" });
    if (res.ok) loadAll();
    else alert("Erreur lors de la suppression.");
  }

  return (
    <div className="space-y-6">
      <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h1 className="text-2xl font-bold text-slate-800">QCM</h1>
          <p className="text-sm text-slate-500">{qcms.length} QCM</p>
        </div>
        <button onClick={openCreate} className="w-full rounded-lg bg-blue-600 px-4 py-2 text-sm font-medium text-white hover:bg-blue-700 sm:w-auto">
          + Nouveau QCM
        </button>
      </div>

      <div className="flex flex-col gap-3 sm:flex-row">
        <input type="text" placeholder="Rechercher un QCM..." value={search} onChange={(e) => setSearch(e.target.value)} onKeyDown={(e) => e.key === "Enter" && loadAll()} className="flex-1 rounded-lg border border-slate-300 px-4 py-2 text-sm text-slate-900 placeholder:text-slate-400 focus:border-blue-500 focus:outline-none" />
        <select value={filterFormation} onChange={(e) => setFilterFormation(e.target.value)} className="rounded-lg border border-slate-300 px-4 py-2 text-sm text-slate-900">
          <option value="">Toutes formations</option>
          {formations.map((f) => <option key={f._id} value={f._id}>{f.title}</option>)}
        </select>
        <button onClick={loadAll} className="rounded-lg border border-slate-300 px-4 py-2 text-sm hover:bg-slate-50">Rechercher</button>
      </div>

      {loading ? (
        <div className="flex h-40 items-center justify-center"><div className="h-8 w-8 animate-spin rounded-full border-4 border-blue-600 border-t-transparent" /></div>
      ) : (
        <DataTable
          columns={[
            { key: "title", label: "Titre" },
            { key: "formationTitle", label: "Formation" },
            { key: "questionsCount", label: "Questions", render: (r) => <span className="font-medium">{r.questionsCount}</span> },
            { key: "passScore", label: "Score requis", render: (r) => `${r.passScore}%` },
            { key: "timeLimit", label: "Durée", render: (r) => r.timeLimit > 0 ? `${r.timeLimit} min` : "Illimité" },
            {
              key: "actions",
              label: "Actions",
              render: (r) => (
                <div className="flex gap-2">
                  <Link href={`/admin/qcm/${r._id}`} className="rounded px-2 py-1 text-xs font-medium text-blue-600 hover:bg-blue-50">📝 Questions</Link>
                  <button onClick={() => openEdit(r)} className="rounded px-2 py-1 text-xs font-medium text-slate-600 hover:bg-slate-50">✏️</button>
                  <button onClick={() => handleDelete(r)} className="rounded px-2 py-1 text-xs font-medium text-red-600 hover:bg-red-50">🗑️</button>
                </div>
              ),
            },
          ]}
          data={qcms}
          emptyMessage="Aucun QCM. Créez le premier !"
          mobileCardRender={(r) => (
            <div className="space-y-3">
              <div>
                <p className="text-sm font-semibold text-slate-900">{r.title}</p>
                <p className="text-xs text-slate-500">{r.formationTitle} • {r.questionsCount} question(s)</p>
              </div>
              <div className="flex justify-between text-xs text-slate-600">
                <span>Score : {r.passScore}%</span>
                <span>{r.timeLimit > 0 ? `${r.timeLimit} min` : "Illimité"}</span>
              </div>
              <div className="flex gap-2 border-t border-slate-100 pt-3">
                <Link href={`/admin/qcm/${r._id}`} className="flex-1 rounded-lg bg-blue-50 px-3 py-2 text-center text-xs font-medium text-blue-700">📝 Questions</Link>
                <button onClick={() => openEdit(r)} className="flex-1 rounded-lg bg-slate-50 px-3 py-2 text-xs font-medium text-slate-700">✏️</button>
                <button onClick={() => handleDelete(r)} className="rounded-lg bg-red-50 px-3 py-2 text-xs font-medium text-red-700">🗑️</button>
              </div>
            </div>
          )}
        />
      )}

      <Modal isOpen={modalOpen} onClose={() => setModalOpen(false)} title={editing ? "Modifier le QCM" : "Nouveau QCM"}>
        {error && <p className="mb-4 rounded bg-red-50 p-3 text-sm text-red-600">{error}</p>}
        <form onSubmit={handleSubmit} className="space-y-4">
          <div>
            <label className="block text-sm font-medium text-slate-700">Titre</label>
            <input name="title" defaultValue={editing?.title || ""} required className="mt-1 block w-full rounded-md border border-slate-300 px-3 py-2 text-sm text-slate-900" />
          </div>
          <div>
            <label className="block text-sm font-medium text-slate-700">Formation</label>
            <select name="formationId" defaultValue={editing?.formationId || ""} required className="mt-1 block w-full rounded-md border border-slate-300 px-3 py-2 text-sm text-slate-900">
              <option value="">Sélectionner...</option>
              {formations.map((f) => <option key={f._id} value={f._id}>{f.title}</option>)}
            </select>
          </div>
          <div>
            <label className="block text-sm font-medium text-slate-700">Description</label>
            <textarea name="description" defaultValue={editing?.description || ""} rows={2} className="mt-1 block w-full rounded-md border border-slate-300 px-3 py-2 text-sm text-slate-900" />
          </div>
          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="block text-sm font-medium text-slate-700">Score requis (%)</label>
              <input name="passScore" type="number" min="0" max="100" defaultValue={editing?.passScore || 70} className="mt-1 block w-full rounded-md border border-slate-300 px-3 py-2 text-sm text-slate-900" />
            </div>
            <div>
              <label className="block text-sm font-medium text-slate-700">Durée (min, 0 = illimité)</label>
              <input name="timeLimit" type="number" min="0" defaultValue={editing?.timeLimit || 0} className="mt-1 block w-full rounded-md border border-slate-300 px-3 py-2 text-sm text-slate-900" />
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