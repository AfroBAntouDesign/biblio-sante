// src/app/(dashboard)/apprentissage/[formationId]/page.jsx
"use client";

import { useEffect, useState } from "react";
import { useParams } from "next/navigation";
import Link from "next/link";
import QcmPlayer from "@/components/client/QcmPlayer";
import DownloadButton from "@/components/client/DownloadButton";
import VideoWithOffline from "@/components/client/VideoWithOffline";
import { getVideoBlob } from "@/lib/offline";

export default function FormationLearningPage() {
  const params = useParams();
  const formationId = params?.formationId;

  const [formation, setFormation] = useState(null);
  const [steps, setSteps] = useState([]);
  const [progress, setProgress] = useState({});
  const [currentStep, setCurrentStep] = useState(null);
  const [qcmId, setQcmId] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [isOffline, setIsOffline] = useState(false);

  async function loadQcmForStep(stepId) {
    if (!stepId) { setQcmId(null); return; }
    try {
      const res = await fetch(`/api/client/qcm/by-step/${stepId}`);
      if (!res.ok) { setQcmId(null); return; }
      const data = await res.json();
      setQcmId(data.qcm?._id || null);
    } catch {
      setQcmId(null);
    }
  }

  async function load() {
    if (!formationId || formationId === "undefined") {
      setError("Formation introuvable.");
      setLoading(false);
      return;
    }

    setLoading(true);
    setError("");

    // Essayer de charger depuis le cache hors-ligne d'abord
    try {
      const { getOfflineSteps } = await import("@/lib/offline");
      const { getOfflineFormations } = await import("@/lib/offline");
      const cachedFormations = await getOfflineFormations();
      const cachedFormation = cachedFormations.find((f) => (f.id || f._id) === formationId);
      const cachedSteps = await getOfflineSteps(formationId);

      if (cachedFormation && cachedSteps.length > 0) {
        setFormation(cachedFormation);
        setSteps(cachedSteps);
        setCurrentStep(cachedSteps[0]);
        setIsOffline(true);
        // Progression locale si hors-ligne
        try {
          const progRes = await fetch(`/api/client/progress?formationId=${formationId}`);
          if (progRes.ok) {
            const progData = await progRes.json();
            const progMap = {};
            (progData.progress || []).forEach((p) => { progMap[p.stepId] = p; });
            setProgress(progMap);
          }
        } catch { /* ignore */ }
        await loadQcmForStep(cachedSteps[0]?._id);
        setLoading(false);
        return;
      }
    } catch { /* pas de cache, continuer avec l'API */ }

    // Chargement normal via l'API
    try {
      const accessRes = await fetch(`/api/client/access/formation/${formationId}`);
      const accessData = await accessRes.json();
      if (!accessRes.ok) {
        setError(accessData.error || "Accès refusé.");
        setLoading(false);
        return;
      }
      setFormation(accessData.item);

      const [stepsRes, progRes] = await Promise.all([
        fetch(`/api/client/formations/${formationId}`),
        fetch(`/api/client/progress?formationId=${formationId}`),
      ]);
      const stepsData = await stepsRes.json();
      const progData = await progRes.json();

      const loadedSteps = stepsData.steps || [];
      setSteps(loadedSteps);

      const progMap = {};
      (progData.progress || []).forEach((p) => { progMap[p.stepId] = p; });
      setProgress(progMap);

      const firstStep = loadedSteps[0] || null;
      setCurrentStep(firstStep);
      if (firstStep) await loadQcmForStep(firstStep._id);
    } catch (e) {
      setError("Erreur de chargement. Vérifiez votre connexion.");
    }

    setLoading(false);
  }

  useEffect(() => {
    load();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [formationId]);

  async function handleSelectStep(step) {
    setCurrentStep(step);
    await loadQcmForStep(step._id);
  }

  async function markCompleted(step) {
  const progressionData = {
    id: `${formationId}-${step._id}`,
    formationId,
    stepId: step._id,
    stepOrder: step.order,
    isCompleted: true,
    completedAt: new Date().toISOString(),
  };

  try {
    // Essayer d'envoyer au serveur
    const res = await fetch("/api/client/progress", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        formationId,
        stepId: step._id,
        stepOrder: step.order,
      }),
    });
    if (!res.ok) throw new Error("Erreur serveur");
  } catch {
    // Hors-ligne : sauvegarder localement + ajouter à pendingSync
    try {
      const { saveProgressionOffline } = await import("@/lib/offline");
      await saveProgressionOffline(progressionData);
    } catch { /* ignore */ }
  }

  // Mettre à jour localement l'état
  setProgress((prev) => ({
    ...prev,
    [step._id]: { ...progressionData, isCompleted: true },
  }));

  // Passer à l'étape suivante
  const idx = steps.findIndex((s) => s._id === step._id);
  if (idx >= 0 && idx < steps.length - 1) {
    const nextStep = steps[idx + 1];
    setCurrentStep(nextStep);
    await loadQcmForStep(nextStep._id);
  }
}
  async function handleQcmPassed() {
    await load();
  }

  if (loading) {
    return (
      <div className="flex h-40 items-center justify-center">
        <div className="h-8 w-8 animate-spin rounded-full border-4 border-blue-600 border-t-transparent" />
      </div>
    );
  }

  if (error) {
    return (
      <div className="rounded-xl border border-red-200 bg-red-50 p-6 text-center">
        <p className="text-red-700">{error}</p>
        <Link href="/formations" className="mt-3 inline-block text-sm text-blue-600 hover:underline">
          ← Retour aux formations
        </Link>
      </div>
    );
  }

  if (!formation) return null;

  return (
    <div className="space-y-6">
      <Link href="/mes-achats" className="text-sm text-blue-600 hover:underline">
        ← Mes achats
      </Link>

      <div className="flex flex-col gap-3 sm:flex-row sm:items-start sm:justify-between">
        <div>
          <h1 className="text-2xl font-bold text-slate-800">{formation.title}</h1>
          <p className="text-sm text-slate-500">
            {steps.length} étape(s) {isOffline && <span className="ml-2 rounded-full bg-yellow-100 px-2 py-0.5 text-xs text-yellow-800">📴 Hors-ligne</span>}
          </p>
        </div>
        {!isOffline && <DownloadButton type="formation" id={formationId} label="Télécharger hors-ligne" />}
      </div>

      <div className="grid grid-cols-1 gap-6 lg:grid-cols-3">
        {/* Sommaire */}
        <aside className="order-2 lg:order-1">
          <h2 className="mb-2 text-sm font-semibold uppercase tracking-wide text-slate-500">
            Sommaire
          </h2>
          <div className="space-y-1">
            {steps.map((s) => {
              const isCompleted = progress[s._id]?.isCompleted;
              const isActive = currentStep?._id === s._id;
              return (
                <button
                  key={s._id}
                  onClick={() => handleSelectStep(s)}
                  className={`flex w-full items-center gap-3 rounded-lg px-3 py-2 text-left text-sm transition ${
                    isActive ? "bg-blue-50 text-blue-700" : "hover:bg-slate-50"
                  }`}
                >
                  <span
                    className={`flex h-6 w-6 flex-shrink-0 items-center justify-center rounded-full text-xs font-bold ${
                      isCompleted
                        ? "bg-green-500 text-white"
                        : isActive
                        ? "bg-blue-600 text-white"
                        : "bg-slate-200 text-slate-600"
                    }`}
                  >
                    {isCompleted ? "✓" : s.order}
                  </span>
                  <span className="truncate">{s.title}</span>
                </button>
              );
            })}
          </div>
        </aside>

        {/* Contenu */}
        <div className="order-1 space-y-4 lg:order-2 lg:col-span-2">
          {currentStep ? (
            <>
              <div>
                <h2 className="text-xl font-semibold text-slate-800">
                  Étape {currentStep.order} : {currentStep.title}
                </h2>
                {currentStep.description && (
                  <p className="mt-2 whitespace-pre-wrap text-sm text-slate-600">
                    {currentStep.description}
                  </p>
                )}
              </div>

              {currentStep.videoUrl && (
                <VideoWithOffline
                  src={currentStep.videoUrl}
                  stepId={currentStep._id}
                  title={currentStep.title}
                />
              )}

              <div className="flex justify-end">
                {progress[currentStep._id]?.isCompleted ? (
                  <span className="rounded-lg bg-green-50 px-4 py-2 text-sm font-medium text-green-700">
                    ✓ Étape terminée
                  </span>
                ) : (
                  <button
                    onClick={() => markCompleted(currentStep)}
                    className="rounded-lg bg-blue-600 px-4 py-2 text-sm font-medium text-white hover:bg-blue-700"
                  >
                    Marquer comme terminée
                  </button>
                )}
              </div>

              {/* QCM de l'étape */}
              {qcmId && (
                <div className="mt-6">
                  <h3 className="mb-3 text-lg font-semibold text-slate-800">
                    Évaluation de l'étape
                  </h3>
                  <QcmPlayer qcmId={qcmId} onPassed={handleQcmPassed} />
                </div>
              )}
            </>
          ) : (
            <p className="text-slate-500">Aucune étape disponible.</p>
          )}
        </div>
      </div>
    </div>
  );
}