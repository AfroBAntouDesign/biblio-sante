// src/components/client/QcmPlayer.jsx
"use client";

import { useEffect, useState } from "react";

export default function QcmPlayer({ qcmId, onPassed }) {
  const [qcm, setQcm] = useState(null);
  const [questions, setQuestions] = useState([]);
  const [answers, setAnswers] = useState({});
  const [result, setResult] = useState(null);
  const [loading, setLoading] = useState(true);
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState("");
  const [currentIndex, setCurrentIndex] = useState(0);

  useEffect(() => {
    setLoading(true);
    setResult(null);
    setAnswers({});
    setCurrentIndex(0);
    fetch(`/api/client/qcm/${qcmId}`)
      .then(async (r) => {
        const d = await r.json();
        if (!r.ok) { setError(d.error || "Erreur."); setLoading(false); return; }
        setQcm(d.qcm);
        setQuestions(d.questions || []);
        setLoading(false);
      })
      .catch(() => { setError("Erreur réseau."); setLoading(false); });
  }, [qcmId]);

  function selectOption(questionId, optionId, multiple) {
    setAnswers((prev) => {
      const current = prev[questionId] || [];
      const arr = Array.isArray(current) ? current : [current];
      if (multiple) {
        return {
          ...prev,
          [questionId]: arr.includes(optionId)
            ? arr.filter((x) => x !== optionId)
            : [...arr, optionId],
        };
      }
      return { ...prev, [questionId]: optionId };
    });
  }

  function isSelected(questionId, optionId) {
    const a = answers[questionId];
    return Array.isArray(a) ? a.includes(optionId) : a === optionId;
  }

  async function handleSubmit() {
    setSubmitting(true);
    setError("");
    const res = await fetch(`/api/client/qcm/${qcmId}/submit`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ answers }),
    });
    const data = await res.json();
    setSubmitting(false);
    if (!res.ok) { setError(data.error || "Erreur."); return; }
    setResult(data);
    if (data.passed && onPassed) onPassed();
  }

  function reset() {
    setAnswers({});
    setResult(null);
    setCurrentIndex(0);
  }

  if (loading) return <div className="flex h-40 items-center justify-center"><div className="h-8 w-8 animate-spin rounded-full border-4 border-blue-600 border-t-transparent" /></div>;
  if (error && !qcm) return <div className="rounded-xl border border-red-200 bg-red-50 p-4 text-sm text-red-700">{error}</div>;
  if (!qcm) return null;

  // Résultat
  if (result) {
    return (
      <div className="space-y-4">
        <div className={`rounded-xl border p-6 ${result.passed ? "border-green-200 bg-green-50" : "border-red-200 bg-red-50"}`}>
          <h3 className={`text-xl font-bold ${result.passed ? "text-green-800" : "text-red-800"}`}>
            {result.passed ? "🎉 Réussi !" : "❌ Échoué"}
          </h3>
          <p className="mt-2 text-2xl font-bold text-slate-900">
            {result.score}% <span className="text-base font-normal text-slate-500">({result.correct}/{result.total} bonnes réponses)</span>
          </p>
          <p className="text-sm text-slate-600">Score requis : {result.passScore}%</p>
        </div>

        <div className="space-y-3">
          {result.details.map((d, i) => (
            <div key={d.questionId} className={`rounded-xl border p-4 ${d.isCorrect ? "border-green-200 bg-green-50" : "border-red-200 bg-red-50"}`}>
              <p className="font-medium text-slate-900">
                {i + 1}. {d.text} {d.isCorrect ? "✅" : "❌"}
              </p>
              <ul className="mt-2 space-y-1 text-sm">
                {d.options.map((o) => {
                  const userPicked = d.userIndices.includes(o.index);
                  const shouldBe = o.isCorrect;
                  let color = "text-slate-600";
                  if (shouldBe) color = "font-medium text-green-700";
                  if (userPicked && !shouldBe) color = "font-medium text-red-700 line-through";
                  return (
                    <li key={o.index} className={color}>
                      {userPicked ? "◉" : "○"} {o.text}
                      {shouldBe && " ✓"}
                      {userPicked && !shouldBe && " ✗"}
                    </li>
                  );
                })}
              </ul>
              {d.explanation && <p className="mt-2 text-xs italic text-slate-500">💡 {d.explanation}</p>}
            </div>
          ))}
        </div>

        <div className="flex justify-end gap-2">
          <button onClick={reset} className="rounded-lg border border-slate-300 px-4 py-2 text-sm font-medium text-slate-700 hover:bg-slate-50">
            Refaire le QCM
          </button>
        </div>
      </div>
    );
  }

  // Passage du QCM
  const q = questions[currentIndex];
  const multi = q?.options?.filter(() => false).length > 0; // simple pour l'instant (toujours single)

  return (
    <div className="space-y-4">
      <div className="rounded-xl border border-slate-200 bg-white p-6">
        <div className="mb-4 flex items-center justify-between">
          <h3 className="text-lg font-semibold text-slate-900">{qcm.title}</h3>
          <span className="text-sm text-slate-500">
            {currentIndex + 1} / {questions.length}
          </span>
        </div>

        <div className="mb-2 h-1.5 w-full overflow-hidden rounded-full bg-slate-100">
          <div
            className="h-full rounded-full bg-blue-600 transition-all"
            style={{ width: `${((currentIndex + 1) / questions.length) * 100}%` }}
          />
        </div>

        {error && <p className="mt-3 rounded bg-red-50 p-2 text-xs text-red-600">{error}</p>}

        {q && (
          <div className="mt-4 space-y-3">
            <p className="font-medium text-slate-900">{q.text}</p>
            <div className="space-y-2">
              {q.options.map((o) => (
                <label
                  key={o.id}
                  className={`flex cursor-pointer items-center gap-3 rounded-lg border p-3 text-sm transition ${
                    isSelected(q._id, o.id)
                      ? "border-blue-500 bg-blue-50 text-blue-900"
                      : "border-slate-200 hover:bg-slate-50"
                  }`}
                >
                  <input
                    type="radio"
                    name={`q-${q._id}`}
                    checked={isSelected(q._id, o.id)}
                    onChange={() => selectOption(q._id, o.id, false)}
                    className="h-4 w-4"
                  />
                  <span>{o.text}</span>
                </label>
              ))}
            </div>
          </div>
        )}

        <div className="mt-6 flex justify-between gap-2">
          <button
            onClick={() => setCurrentIndex((i) => Math.max(0, i - 1))}
            disabled={currentIndex === 0}
            className="rounded-lg border border-slate-300 px-4 py-2 text-sm font-medium text-slate-700 hover:bg-slate-50 disabled:opacity-40"
          >
            ← Précédent
          </button>

          {currentIndex < questions.length - 1 ? (
            <button
              onClick={() => setCurrentIndex((i) => i + 1)}
              disabled={!answers[q?._id]}
              className="rounded-lg bg-blue-600 px-4 py-2 text-sm font-medium text-white hover:bg-blue-700 disabled:opacity-40"
            >
              Suivant →
            </button>
          ) : (
            <button
              onClick={handleSubmit}
              disabled={submitting || Object.keys(answers).length < questions.length}
              className="rounded-lg bg-green-600 px-4 py-2 text-sm font-medium text-white hover:bg-green-700 disabled:opacity-40"
            >
              {submitting ? "Envoi..." : "Terminer le QCM"}
            </button>
          )}
        </div>
      </div>
    </div>
  );
}