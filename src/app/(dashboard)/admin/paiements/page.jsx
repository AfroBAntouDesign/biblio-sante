// src/app/(dashboard)/admin/paiements/page.jsx
"use client";

import { useEffect, useState } from "react";
import DataTable from "@/components/admin/DataTable";
import StatCard from "@/components/admin/StatCard";

const STATUS_COLORS = {
  SUCCESS: "bg-green-100 text-green-700",
  PENDING: "bg-yellow-100 text-yellow-700",
  FAILED: "bg-red-100 text-red-700",
  CANCELLED: "bg-slate-100 text-slate-600",
  REFUNDED: "bg-purple-100 text-purple-700",
};

export default function PaiementsPage() {
  const [orders, setOrders] = useState([]);
  const [stats, setStats] = useState({ totalRevenue: 0, successCount: 0, pendingCount: 0, failedCount: 0 });
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState("");
  const [filterStatus, setFilterStatus] = useState("");

  async function load() {
    setLoading(true);
    const params = new URLSearchParams();
    if (search) params.set("search", search);
    if (filterStatus) params.set("status", filterStatus);
    const res = await fetch(`/api/admin/orders?${params}`);
    const data = await res.json();
    setOrders(data.orders || []);
    setStats(data.stats || {});
    setLoading(false);
  }

  useEffect(() => {
    load();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [filterStatus]);

  async function changeStatus(order, newStatus) {
    const labels = { SUCCESS: "valider", FAILED: "marquer comme échoué", REFUNDED: "rembourser" };
    if (!confirm(`Voulez-vous ${labels[newStatus]} la commande de ${order.userEmail} ?`)) return;
    const res = await fetch(`/api/admin/orders/${order._id}`, {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ status: newStatus }),
    });
    if (res.ok) load();
    else alert("Erreur.");
  }

  return (
    <div className="space-y-6">
      <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h1 className="text-2xl font-bold text-slate-800">Paiements</h1>
          <p className="text-sm text-slate-500">{orders.length} commande(s)</p>
        </div>
      </div>

      {/* KPIs */}
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
        <StatCard title="Revenus totaux" value={`${stats.totalRevenue?.toLocaleString()} FCFA`} icon="💰" color="orange" />
        <StatCard title="Réussies" value={stats.successCount || 0} icon="✅" color="green" />
        <StatCard title="En attente" value={stats.pendingCount || 0} icon="⏳" color="purple" />
        <StatCard title="Échouées" value={stats.failedCount || 0} icon="❌" color="blue" />
      </div>

      {/* Filtres */}
      <div className="flex flex-col gap-3 sm:flex-row">
        <input type="text" placeholder="Rechercher email ou titre..." value={search} onChange={(e) => setSearch(e.target.value)} onKeyDown={(e) => e.key === "Enter" && load()} className="flex-1 rounded-lg border border-slate-300 px-4 py-2 text-sm text-slate-900 placeholder:text-slate-400 focus:border-blue-500 focus:outline-none" />
        <select value={filterStatus} onChange={(e) => setFilterStatus(e.target.value)} className="rounded-lg border border-slate-300 px-4 py-2 text-sm text-slate-900">
          <option value="">Tous statuts</option>
          <option value="SUCCESS">Succès</option>
          <option value="PENDING">En attente</option>
          <option value="FAILED">Échouée</option>
          <option value="REFUNDED">Remboursée</option>
        </select>
        <button onClick={load} className="rounded-lg border border-slate-300 px-4 py-2 text-sm hover:bg-slate-50">Rechercher</button>
      </div>

      {loading ? (
        <div className="flex h-40 items-center justify-center"><div className="h-8 w-8 animate-spin rounded-full border-4 border-blue-600 border-t-transparent" /></div>
      ) : (
        <DataTable
          columns={[
            {
              key: "createdAt",
              label: "Date",
              render: (r) => r.createdAt ? new Date(r.createdAt).toLocaleDateString("fr-FR") : "—",
            },
            { key: "userEmail", label: "Client" },
            { key: "title", label: "Article" },
            { key: "amount", label: "Montant", render: (r) => <span className="font-medium">{r.amount.toLocaleString()} FCFA</span> },
            { key: "provider", label: "Fournisseur", render: (r) => <span className="text-xs">{r.provider === "MTN_MOMO" ? "📱 MTN" : "📱 Orange"}</span> },
            {
              key: "status",
              label: "Statut",
              render: (r) => (
                <span className={`rounded-full px-2 py-1 text-xs font-medium ${STATUS_COLORS[r.status]}`}>
                  {r.status}
                </span>
              ),
            },
            {
              key: "actions",
              label: "Actions",
              render: (r) => (
                <div className="flex gap-1">
                  {r.status === "PENDING" && (
                    <>
                      <button onClick={() => changeStatus(r, "SUCCESS")} className="rounded px-2 py-1 text-xs font-medium text-green-600 hover:bg-green-50">✓ Valider</button>
                      <button onClick={() => changeStatus(r, "FAILED")} className="rounded px-2 py-1 text-xs font-medium text-red-600 hover:bg-red-50">✗ Rejeter</button>
                    </>
                  )}
                  {r.status === "SUCCESS" && (
                    <button onClick={() => changeStatus(r, "REFUNDED")} className="rounded px-2 py-1 text-xs font-medium text-purple-600 hover:bg-purple-50">↩ Rembourser</button>
                  )}
                </div>
              ),
            },
          ]}
          data={orders}
          emptyMessage="Aucune commande."
          mobileCardRender={(r) => (
            <div className="space-y-2">
              <div className="flex items-start justify-between gap-2">
                <div className="min-w-0 flex-1">
                  <p className="truncate text-sm font-semibold text-slate-900">{r.title}</p>
                  <p className="truncate text-xs text-slate-500">{r.userEmail}</p>
                </div>
                <span className={`rounded-full px-2 py-1 text-xs font-medium ${STATUS_COLORS[r.status]}`}>{r.status}</span>
              </div>
              <div className="flex justify-between text-xs">
                <span className="font-medium text-slate-900">{r.amount.toLocaleString()} FCFA</span>
                <span className="text-slate-500">{r.provider === "MTN_MOMO" ? "MTN" : "Orange"}</span>
              </div>
            </div>
          )}
        />
      )}
    </div>
  );
}