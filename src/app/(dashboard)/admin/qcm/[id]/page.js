// src/app/(dashboard)/admin/qcm/[id]/page.jsx
"use client";

import { use, useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import Link from "next/link";
import Modal from "@/components/admin/Modal";

export default function QcmEditorPage({ params }) {
  const { id } = use(params);
  const router = useRouter();
  const [qcm, setQcm] = useState(null);
  const [questions, setQuestions] = useState([]);
  const [loading, setLoading] = useState(true);
  const [modalOpen, setModalOpen] = useState(false);
  const [editing, setEditing] = useState(null);
  const [error, setError] = useState("");
  const [submitting, setSubmitting] = useState(false);
  const [options, setOptions] = useState([
    { text: "", isCorrect: false },
    { text: "", isCorrect: false },
  ]);

  async function load() {
    setLoading(true);
    const res = await fetch(`/api/admin/qcm/${id}`);
    const data = await res.json();
    if (!res.ok) { alert(data.error); router.push("/admin/qcm"); return; }
    setQcm(data.qcm);
    setQuestions(data.questions || []);
    setLoading(false);
  }

  useEffect(() => { load(); }, [id]);

  function openCreate() {
    setEditing(null);
    setOptions([{ text: "", isCorrect: false }, { text: "", isCorrect: false }]);
    setError("");
    setModalOpen(true);
  }

  function openEdit(q) {
    setEditing(q);
    setOptions(q.options.map((o) => ({ text: o.text, isCorrect: o.isCorrect })));
    setError("");
    setModalOpen(true);
  }

  function updateOption(index, field, value) {
    setOptions((prev) => prev.map((o, i) => (i === index ? { ...o, [field]: value } : o)));
  }

  function addOption() {
    setOptions((prev) => [...prev, { text: "", isCorrect: false }]);
  }

  function removeOption(index) {
    setOptions((prev) => prev.filter((_, i) => i !== index));
  }

  async function handleSubmit(e) {
    e.preventDefault();
    setError("");
    if (options.filter((o) => o.text.trim()).length < 2) {
      setError("Au moins 2 options avec texte.");
      return;
    }
    if (!options.some((o) => o.isCorrect)) {
      setError("Au moins une bonne réponse.");
      return;
    }
    setSubmitting(true);
    const formData = new FormData(e.target);
    const payload = {
      text: formData.get("text"),
      explanation: formData.get("explanation"),
      options,
    };
    const url = editing
      ? `/api/admin/qcm/${id}/questions/${editing._id}`
      : `/api/admin/qcm/${id}/questions`;
    const method = editing ? "PATCH" : "POST";
    const res = await fetch(url, { method, headers: { "Content-Type": "application/json" }, body: JSON.stringify(payload) });
    const data = await res.json();
    setSubmitting(false);
    if (!res.ok) { setError(data.error || "Erreur."); return; }
    setModalOpen(false);
    load();
  }

  async function handleDelete(q) {
    if (!confirm("Supprimer cette question ?")) return;
    const res = await fetch(`/api/admin/qcm/${id}/questions/${q._id}`, { method: "DELETE" });
    if (res.ok) load();
  }

  if (loading) return <div className="flex h-40 items-center justify-center"><div className="h-8 w-8 animate-spin rounded-full border-4 border-blue-600 border-t-transparent" /></div>;
  if (!qcm) return null;

  return (
    <div className="space-y-6">
      <div>
        <Link href="/admin/qcm" className="text-sm text-blue-600 hover:underline">← Retour aux QCM</Link>
        <h1 className="mt-2 text-2xl font-bold text-slate-800">{qcm.title}</h1>
        <p className="text-sm text-slate-500">
          Formation : {qcm.formationTitle} • Score requis : {qcm.passScore}% • {questions.length} question(s)
        </p>
      </div>

      <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h2 className="text-lg font-semibold text-slate-800">Questions</h2>
          <p className="text-sm text-slate-500">Chaque question peut avoir plusieurs bonnes réponses.</p>
        </div>
        <button onClick={openCreate} className="w-full rounded-lg bg-blue-600 px-4 py-2 text-sm font-medium text-white hover:bg-blue-700 sm:w-auto">
          + Nouvelle question
        </button>
      </div>

      {questions.length === 0 ? (
        <div className="rounded-xl border border-dashed border-slate-300 bg-white p-12 text-center">
          <p className="text-4xl">❓</p>
          <p className="mt-2 text-slate-600">Aucune question pour le moment.</p>
          <button onClick={openCreate} className="mt-4 rounded-lg bg-blue-600 px-4 py-2 text-sm font-medium text-white">Créer la première</button>
        </div>
      ) : (
        <div className="space-y-3">
          {questions.map((q) => (
            <div key={q._id} className="rounded-xl border border-slate-200 bg-white p-4 shadow-sm">
              <div className="flex flex-col gap-3 sm:flex-row sm:items-start sm:justify-between">
                <div className="min-w-0 flex-1">
                  <div className="flex items-start gap-2">
                    <span className="flex h-7 w-7 flex-shrink-0 items-center justify-center rounded-full bg-blue-100 text-xs font-bold text-blue-700">{q.order}</span>
                    <p className="font-medium text-slate-900">{q.text}</p>
                  </div>
                  <ul className="mt-2 space-y-1 pl-9">
                    {q.options.map((o, i) => (
                      <li key={i} className={`text-sm ${o.isCorrect ? "font-medium text-green-700" : "text-slate-600"}`}>
                        {o.isCorrect ? "✓" : "○"} {o.text}
                      </li>
                    ))}
                  </ul>
                  {q.explanation && (
                    <p className="mt-2 pl-9 text-xs italic text-slate-500">💡 {q.explanation}</p>
                  )}
                </div>
                <div className="flex gap-2">
                  <button onClick={() => openEdit(q)} className="rounded-lg bg-blue-50 px-3 py-2 text-xs font-medium text-blue-700 hover:bg-blue-100">✏️</button>
                  <button onClick={() => handleDelete(q)} className="rounded-lg bg-red-50 px-3 py-2 text-xs font-medium text-red-700 hover:bg-red-100">🗑️</button>
                </div>
              </div>
            </div>
          ))}
        </div>
      )}

      <Modal isOpen={modalOpen} onClose={() => setModalOpen(false)} title={editing ? "Modifier la question" : "Nouvelle question"}>
        {error && <p className="mb-4 rounded bg-red-50 p-3 text-sm text-red-600">{error}</p>}
        <form onSubmit={handleSubmit} className="space-y-4">
          <div>
            <label className="block text-sm font-medium text-slate-700">Question</label>
            <textarea name="text" defaultValue={editing?.text || ""} required rows={2} className="mt-1 block w-full rounded-md border border-slate-300 px-3 py-2 text-sm text-slate-900" />
          </div>
          <div>
            <label className="block text-sm font-medium text-slate-700">Options (cocher les bonnes réponses)</label>
            <div className="mt-2 space-y-2">
              {options.map((o, i) => (
                <div key={i} className="flex items-center gap-2">
                  <input type="checkbox" checked={o.isCorrect} onChange={(e) => updateOption(i, "isCorrect", e.target.checked)} className="h-4 w-4 rounded border-slate-300" />
                  <input value={o.text} onChange={(e) => updateOption(i, "text", e.target.value)} placeholder={`Option ${i + 1}`} className="flex-1 rounded-md border border-slate-300 px-3 py-2 text-sm text-slate-900" />
                  {options.length > 2 && (
                    <button type="button" onClick={() => removeOption(i)} className="text-red-600 hover:text-red-800">✕</button>
                  )}
                </div>
              ))}
            </div>
            <button type="button" onClick={addOption} className="mt-2 text-sm font-medium text-blue-600 hover:underline">+ Ajouter une option</button>
          </div>
          <div>
            <label className="block text-sm font-medium text-slate-700">Explication (optionnel)</label>
            <textarea name="explanation" defaultValue={editing?.explanation || ""} rows={2} className="mt-1 block w-full rounded-md border border-slate-300 px-3 py-2 text-sm text-slate-900" />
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