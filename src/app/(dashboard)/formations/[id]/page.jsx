// src/app/(dashboard)/formations/[id]/page.jsx
"use client";

import { use, useEffect, useState } from "react";
import Link from "next/link";

export default function FormationDetailPage({ params }) {
  const { id } = use(params);
  const [formation, setFormation] = useState(null);
  const [steps, setSteps] = useState([]);
  const [loading, setLoading] = useState(true);
  const [buying, setBuying] = useState(false);
  const [phone, setPhone] = useState("");
  const [provider, setProvider] = useState("MTN_MOMO");
  const [message, setMessage] = useState(null);

  useEffect(() => {
    fetch(`/api/public/formations`)
      .then((r) => r.json())
      .then((d) => {
        const f = d.formations?.find((x) => x._id === id);
        setFormation(f || null);
        setLoading(false);
      });
  }, [id]);

  async function handleBuy() {
    if (!phone) { setMessage({ type: "error", text: "Numéro de téléphone requis." }); return; }
    setBuying(true);
    setMessage(null);
    const res = await fetch("/api/payments/initiate", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ itemType: "formation", itemId: id, phone, provider }),
    });
    const data = await res.json();
    setBuying(false);
    if (!res.ok) { setMessage({ type: "error", text: data.error || "Erreur." }); return; }
    setMessage({ type: "success", text: data.message || "Paiement effectué." });
  }

  if (loading) return <div className="flex h-40 items-center justify-center"><div className="h-8 w-8 animate-spin rounded-full border-4 border-blue-600 border-t-transparent" /></div>;
  if (!formation) return <div className="text-center text-slate-500">Formation introuvable.</div>;

  return (
    <div className="space-y-6">
      <Link href="/formations" className="text-sm text-blue-600 hover:underline">← Retour aux formations</Link>

      <div className="grid grid-cols-1 gap-8 lg:grid-cols-3">
        <div className="flex h-64 items-center justify-center rounded-2xl bg-gradient-to-br from-purple-500 to-pink-600 text-white lg:h-80">
          <span className="text-7xl">🎓</span>
        </div>

        <div className="space-y-4 lg:col-span-2">
          <div>
            <h1 className="text-3xl font-bold text-slate-800">{formation.title}</h1>
            <span className="mt-2 inline-block rounded-full bg-slate-100 px-3 py-1 text-xs font-medium text-slate-600">
              {formation.categoryName} • {formation.stepsCount} étape(s)
            </span>
          </div>

          <p className="text-slate-700">{formation.description || "Aucune description."}</p>

          <div className="rounded-xl border border-slate-200 bg-white p-6">
            {formation.isFree ? (
              <div>
                <p className="text-2xl font-bold text-green-600">Gratuit</p>
                <p className="mt-1 text-sm text-slate-500">Accès libre après connexion.</p>
              </div>
            ) : (
              <div className="space-y-4">
                <p className="text-2xl font-bold text-slate-900">{formation.price.toLocaleString()} FCFA</p>
                <div className="grid gap-3 sm:grid-cols-2">
                  <select value={provider} onChange={(e) => setProvider(e.target.value)} className="rounded-lg border border-slate-300 px-3 py-2 text-sm text-slate-900">
                    <option value="MTN_MOMO">📱 MTN Mobile Money</option>
                    <option value="ORANGE_MONEY">📱 Orange Money</option>
                  </select>
                  <input type="tel" placeholder="237 6XX XXX XXX" value={phone} onChange={(e) => setPhone(e.target.value)} className="rounded-lg border border-slate-300 px-3 py-2 text-sm text-slate-900" />
                </div>
                <button onClick={handleBuy} disabled={buying} className="w-full rounded-lg bg-blue-600 px-4 py-3 font-medium text-white hover:bg-blue-700 disabled:opacity-50">
                  {buying ? "Traitement..." : "Acheter la formation"}
                </button>
              </div>
            )}
            {message && (
              <p className={`mt-3 rounded-lg p-3 text-sm ${message.type === "success" ? "bg-green-50 text-green-700" : "bg-red-50 text-red-600"}`}>
                {message.text}
              </p>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}