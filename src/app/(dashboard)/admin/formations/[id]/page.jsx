// src/app/(dashboard)/admin/formations/[id]/page.jsx
"use client";

import { use, useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import Link from "next/link";
import Modal from "@/components/admin/Modal";

export default function FormationDetailPage({ params }) {
  const { id } = use(params);
  const router = useRouter();
  const [formation, setFormation] = useState(null);
  const [steps, setSteps] = useState([]);
  const [loading, setLoading] = useState(true);
  const [modalOpen, setModalOpen] = useState(false);
  const [editing, setEditing] = useState(null);
  const [error, setError] = useState("");
  const [submitting, setSubmitting] = useState(false);
  const [uploading, setUploading] = useState(false);
  const [uploadedVideo, setUploadedVideo] = useState(null);

  async function load() {
    setLoading(true);
    const res = await fetch(`/api/admin/formations/${id}`);
    const data = await res.json();
    if (!res.ok) { alert(data.error); router.push("/admin/formations"); return; }
    setFormation(data.formation);
    setSteps(data.steps || []);
    setLoading(false);
  }

  useEffect(() => { load(); }, [id]);

  function openCreate() {
    setEditing(null);
    setUploadedVideo(null);
    setError("");
    setModalOpen(true);
  }

  function openEdit(step) {
    setEditing(step);
    setUploadedVideo(step.videoUrl ? { url: step.videoUrl, filename: step.videoFilename } : null);
    setError("");
    setModalOpen(true);
  }

  async function handleVideoUpload(e) {
    const file = e.target.files?.[0];
    if (!file) return;
    setError("");
    setUploading(true);
    const formData = new FormData();
    formData.append("file", file);
    const res = await fetch("/api/admin/upload/video", { method: "POST", body: formData });
    const data = await res.json();
    setUploading(false);
    if (!res.ok) {
      setError(data.error || "Erreur d'upload.");
      return;
    }
    setUploadedVideo({
      url: data.url,
      filename: data.filename,
      size: data.size,
    });
  }

  async function handleSubmit(e) {
    e.preventDefault();
    setError("");
    if (!uploadedVideo) {
      setError("Veuillez téléverser la vidéo de l'étape.");
      return;
    }
    setSubmitting(true);
    const formData = new FormData(e.target);
    const payload = {
      title: formData.get("title"),
      description: formData.get("description"),
      videoUrl: uploadedVideo.url,
      videoFilename: uploadedVideo.filename,
      videoSize: uploadedVideo.size,
    };
    const url = editing
      ? `/api/admin/formations/${id}/steps/${editing._id}`
      : `/api/admin/formations/${id}/steps`;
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
    load();
  }

  async function handleDelete(step) {
    if (!confirm(`Supprimer l'étape "${step.title}" et sa vidéo ?`)) return;
    const res = await fetch(`/api/admin/formations/${id}/steps/${step._id}`, { method: "DELETE" });
    if (res.ok) load();
    else alert("Erreur lors de la suppression.");
  }

  if (loading) {
    return (
      <div className="flex h-40 items-center justify-center">
        <div className="h-8 w-8 animate-spin rounded-full border-4 border-blue-600 border-t-transparent" />
      </div>
    );
  }
  if (!formation) return null;

  return (
    <div className="space-y-6">
      {/* Header */}
      <div>
        <Link href="/admin/formations" className="text-sm text-blue-600 hover:underline">
          ← Retour aux formations
        </Link>
        <h1 className="mt-2 text-2xl font-bold text-slate-800">{formation.title}</h1>
        <p className="text-sm text-slate-500">
          {formation.categoryName} • Mode : {formation.unlockMode} • {steps.length} étape(s)
        </p>
        {formation.description && (
          <p className="mt-2 max-w-2xl text-sm text-slate-600">{formation.description}</p>
        )}
      </div>

      {/* Header étapes */}
      <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h2 className="text-lg font-semibold text-slate-800">Étapes de la formation</h2>
          <p className="text-sm text-slate-500">
            Chaque étape contient une description des notions et une vidéo pratique.
          </p>
        </div>
        <button
          onClick={openCreate}
          className="w-full rounded-lg bg-blue-600 px-4 py-2 text-sm font-medium text-white hover:bg-blue-700 sm:w-auto"
        >
          + Nouvelle étape
        </button>
      </div>

      {/* Liste des étapes */}
      {steps.length === 0 ? (
        <div className="rounded-xl border border-dashed border-slate-300 bg-white p-12 text-center">
          <p className="text-4xl">🎬</p>
          <p className="mt-2 text-slate-600">Aucune étape pour le moment.</p>
          <button onClick={openCreate} className="mt-4 rounded-lg bg-blue-600 px-4 py-2 text-sm font-medium text-white hover:bg-blue-700">
            Créer la première étape
          </button>
        </div>
      ) : (
        <div className="space-y-4">
          {steps.map((step) => (
            <div key={step._id} className="overflow-hidden rounded-xl border border-slate-200 bg-white shadow-sm">
              <div className="flex flex-col gap-4 p-4 sm:flex-row">
                {/* Numéro + aperçu vidéo */}
                <div className="flex-shrink-0">
                  <div className="relative h-32 w-full overflow-hidden rounded-lg bg-slate-900 sm:h-24 sm:w-40">
                    {step.videoUrl ? (
                      <video
                        src={step.videoUrl}
                        className="h-full w-full object-cover"
                        preload="metadata"
                        muted
                      />
                    ) : (
                      <div className="flex h-full items-center justify-center text-3xl text-slate-500">🎬</div>
                    )}
                    <div className="absolute left-2 top-2 flex h-7 w-7 items-center justify-center rounded-full bg-blue-600 text-xs font-bold text-white">
                      {step.order}
                    </div>
                  </div>
                </div>

                {/* Contenu */}
                <div className="min-w-0 flex-1">
                  <h3 className="font-semibold text-slate-900">{step.title}</h3>
                  {step.description && (
                    <p className="mt-1 line-clamp-2 text-sm text-slate-600">{step.description}</p>
                  )}
                  <div className="mt-2 flex flex-wrap gap-2 text-xs">
                    {step.videoFilename && (
                      <span className="rounded-full bg-purple-100 px-2 py-1 text-purple-700">
                        🎥 {step.videoFilename}
                      </span>
                    )}
                    {step.videoSize > 0 && (
                      <span className="rounded-full bg-slate-100 px-2 py-1 text-slate-600">
                        {(step.videoSize / 1024 / 1024).toFixed(1)} MB
                      </span>
                    )}
                  </div>
                </div>

                {/* Actions */}
                <div className="flex gap-2 sm:flex-col">
                  <button
                    onClick={() => openEdit(step)}
                    className="flex-1 rounded-lg bg-blue-50 px-3 py-2 text-xs font-medium text-blue-700 hover:bg-blue-100 sm:flex-none"
                  >
                    ✏️ Modifier
                  </button>
                  <button
                    onClick={() => handleDelete(step)}
                    className="flex-1 rounded-lg bg-red-50 px-3 py-2 text-xs font-medium text-red-700 hover:bg-red-100 sm:flex-none"
                  >
                    🗑️ Supprimer
                  </button>
                </div>
              </div>
            </div>
          ))}
        </div>
      )}

      {/* Modal étape */}
      <Modal
        isOpen={modalOpen}
        onClose={() => setModalOpen(false)}
        title={editing ? "Modifier l'étape" : "Nouvelle étape"}
      >
        {error && <p className="mb-4 rounded bg-red-50 p-3 text-sm text-red-600">{error}</p>}
        <form onSubmit={handleSubmit} className="space-y-4">
          <div>
            <label className="block text-sm font-medium text-slate-700">Titre de l'étape</label>
            <input
              name="title"
              defaultValue={editing?.title || ""}
              required
              placeholder="Ex : Introduction à l'échographie obstétricale"
              className="mt-1 block w-full rounded-md border border-slate-300 px-3 py-2 text-sm text-slate-900 placeholder:text-slate-400 focus:border-blue-500 focus:outline-none"
            />
          </div>

          <div>
            <label className="block text-sm font-medium text-slate-700">
              Description des notions à étudier
            </label>
            <textarea
              name="description"
              defaultValue={editing?.description || ""}
              rows={4}
              placeholder="Décrivez les notions théoriques que l'apprenant doit maîtriser avant de passer à la vidéo pratique..."
              className="mt-1 block w-full rounded-md border border-slate-300 px-3 py-2 text-sm text-slate-900 placeholder:text-slate-400 focus:border-blue-500 focus:outline-none"
            />
          </div>

          <div>
            <label className="block text-sm font-medium text-slate-700">
              Vidéo pratique (MP4, WEBM, OGV, MOV — max 500 MB)
            </label>
            <div className="mt-1">
              <input
                type="file"
                accept="video/mp4,video/webm,video/ogg,video/quicktime"
                onChange={handleVideoUpload}
                className="block w-full text-sm text-slate-900 file:mr-3 file:rounded-lg file:border-0 file:bg-blue-600 file:px-4 file:py-2 file:text-sm file:font-medium file:text-white hover:file:bg-blue-700"
              />
              {uploading && (
                <p className="mt-2 text-xs text-blue-600">Téléversement en cours...</p>
              )}
              {uploadedVideo && (
                <div className="mt-3 rounded-lg border border-green-200 bg-green-50 p-3">
                  <p className="text-xs font-medium text-green-700">
                    ✅ {uploadedVideo.filename || "Vidéo existante"}
                  </p>
                  {uploadedVideo.size > 0 && (
                    <p className="text-xs text-green-600">
                      Taille : {(uploadedVideo.size / 1024 / 1024).toFixed(1)} MB
                    </p>
                  )}
                </div>
              )}
            </div>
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
              disabled={submitting || uploading}
              className="rounded-lg bg-blue-600 px-4 py-2 text-sm font-medium text-white hover:bg-blue-700 disabled:opacity-50"
            >
              {submitting ? "..." : editing ? "Enregistrer" : "Créer"}
            </button>
          </div>
        </form>
      </Modal>
    </div>
  );
}