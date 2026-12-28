// src/app/(dashboard)/admin/page.jsx
"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import StatCard from "@/components/admin/StatCard";
import DataTable from "@/components/admin/DataTable";

export default function AdminDashboardPage() {
  const [stats, setStats] = useState({ users: 0, books: 0, formations: 0, revenue: 0 });
  const [recentUsers, setRecentUsers] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    async function load() {
      try {
        const res = await fetch("/api/admin/stats");
        const data = await res.json();
        setStats(data.stats);
        setRecentUsers(data.recentUsers);
      } catch (e) {
        console.error(e);
      } finally {
        setLoading(false);
      }
    }
    load();
  }, []);

  if (loading) {
    return (
      <div className="flex h-64 items-center justify-center">
        <div className="h-10 w-10 animate-spin rounded-full border-4 border-blue-600 border-t-transparent" />
      </div>
    );
  }

  return (
    <div className="space-y-8">
      {/* Header */}
      <div className="flex flex-col gap-4 rounded-2xl bg-gradient-to-r from-blue-600 to-indigo-700 p-8 text-white shadow-lg sm:flex-row sm:items-center sm:justify-between">
        <div>
          <p className="text-sm font-medium text-blue-100">Tableau de bord administrateur</p>
          <h1 className="mt-1 text-3xl font-bold">Bonjour, Super Admin 👋</h1>
          <p className="mt-2 text-sm text-blue-100">
            Voici l'activité de BIBLIO SANTÉ aujourd'hui.
          </p>
        </div>
        <div className="flex gap-2">
          <Link
            href="/admin/formations"
            className="rounded-lg bg-white/10 px-4 py-2 text-sm font-medium backdrop-blur hover:bg-white/20"
          >
            + Formation
          </Link>
          <Link
            href="/admin/livres"
            className="rounded-lg bg-white px-4 py-2 text-sm font-medium text-blue-700 hover:bg-blue-50"
          >
            + Livre
          </Link>
        </div>
      </div>

      {/* KPIs */}
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
        <StatCard title="Utilisateurs" value={stats.users} change={12} icon="👥" color="blue" />
        <StatCard title="Livres" value={stats.books} change={5} icon="📚" color="purple" />
        <StatCard title="Formations" value={stats.formations} change={8} icon="🎓" color="green" />
        <StatCard title="Revenus (FCFA)" value={stats.revenue.toLocaleString()} change={-3} icon="💰" color="orange" />
        <StatCard title="Catégories" value={stats.categories || 0} icon="📁" color="blue" />
      </div>

      {/* Grille principale */}
      <div className="grid grid-cols-1 gap-6 lg:grid-cols-3">
        {/* Derniers inscrits */}
        <div className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm lg:col-span-2">
          <div className="mb-4 flex items-center justify-between">
            <div>
              <h2 className="text-lg font-semibold text-slate-800">Derniers inscrits</h2>
              <p className="text-sm text-slate-500">Les 5 derniers comptes créés</p>
            </div>
            <Link href="/admin/utilisateurs" className="text-sm font-medium text-blue-600 hover:underline">
              Voir tout →
            </Link>
          </div>
          <DataTable
            columns={[
              { key: "name", label: "Nom" },
              { key: "email", label: "Email" },
              {
                key: "role",
                label: "Rôle",
                render: (row) => {
                  const colors = {
                    SUPERADMIN: "bg-red-100 text-red-700",
                    MANAGER: "bg-purple-100 text-purple-700",
                    CLIENT: "bg-blue-100 text-blue-700",
                  };
                  return (
                    <span className={`rounded-full px-2 py-1 text-xs font-medium ${colors[row.role] || "bg-slate-100"}`}>
                      {row.role}
                    </span>
                  );
                },
              },
              {
                key: "createdAt",
                label: "Inscription",
                render: (row) => new Date(row.createdAt).toLocaleDateString("fr-FR"),
              },
            ]}
            data={recentUsers}
            emptyMessage="Aucun utilisateur."
          />
        </div>

        {/* Actions rapides */}
        <div className="space-y-3">
          <h2 className="text-lg font-semibold text-slate-800">Actions rapides</h2>
          {[
            { href: "/admin/livres", label: "Gérer les livres", icon: "📚", desc: "Ajouter, modifier" },
            { href: "/admin/formations", label: "Gérer les formations", icon: "🎓", desc: "Créer des parcours" },
            { href: "/admin/utilisateurs", label: "Utilisateurs", icon: "👥", desc: "Gérer les comptes" },
            { href: "/admin/managers", label: "Managers", icon: "🧑‍💼", desc: "Créer des formateurs" },
          ].map((action) => (
            <Link
              key={action.href}
              href={action.href}
              className="group flex items-center gap-4 rounded-xl border border-slate-200 bg-white p-4 transition-all hover:border-blue-300 hover:shadow-md"
            >
              <div className="flex h-11 w-11 items-center justify-center rounded-lg bg-blue-50 text-xl transition group-hover:bg-blue-100">
                {action.icon}
              </div>
              <div className="flex-1">
                <p className="text-sm font-medium text-slate-800">{action.label}</p>
                <p className="text-xs text-slate-500">{action.desc}</p>
              </div>
              <span className="text-slate-400 transition group-hover:text-blue-600">→</span>
            </Link>
          ))}
        </div>
      </div>

      {/* Deux colonnes : formations + activité */}
      <div className="grid grid-cols-1 gap-6 lg:grid-cols-2">
        {/* Progression des formations */}
        <div className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm">
          <div className="mb-6 flex items-center justify-between">
            <h2 className="text-lg font-semibold text-slate-800">Top formations</h2>
            <span className="text-xs text-slate-500">Complétion</span>
          </div>
          <div className="space-y-5">
            {[
              { name: "Échographie obstétricale", progress: 78, color: "bg-blue-600" },
              { name: "Scanner cérébral", progress: 62, color: "bg-indigo-600" },
              { name: "IRM rachidienne", progress: 45, color: "bg-purple-600" },
              { name: "Mammographie", progress: 91, color: "bg-pink-600" },
            ].map((f) => (
              <div key={f.name}>
                <div className="mb-1 flex justify-between text-sm">
                  <span className="font-medium text-slate-700">{f.name}</span>
                  <span className="text-slate-500">{f.progress}%</span>
                </div>
                <div className="h-2 overflow-hidden rounded-full bg-slate-100">
                  <div className={`h-full rounded-full ${f.color}`} style={{ width: `${f.progress}%` }} />
                </div>
              </div>
            ))}
          </div>
        </div>

        {/* Activité récente */}
        <div className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm">
          <h2 className="mb-4 text-lg font-semibold text-slate-800">Activité récente</h2>
          <ul className="space-y-4">
            {[
              { icon: "👤", text: "Nouvel utilisateur inscrit", time: "Il y a 5 min", color: "bg-blue-50" },
              { icon: "📚", text: "Nouveau livre ajouté", time: "Il y a 1h", color: "bg-purple-50" },
              { icon: "🎓", text: "Formation publiée", time: "Il y a 3h", color: "bg-green-50" },
              { icon: "💰", text: "Paiement reçu : 15 000 FCFA", time: "Il y a 5h", color: "bg-orange-50" },
            ].map((a, i) => (
              <li key={i} className="flex items-start gap-3">
                <div className={`flex h-9 w-9 items-center justify-center rounded-lg ${a.color}`}>
                  {a.icon}
                </div>
                <div className="flex-1">
                  <p className="text-sm text-slate-700">{a.text}</p>
                  <p className="text-xs text-slate-400">{a.time}</p>
                </div>
              </li>
            ))}
          </ul>
        </div>
      </div>

      {/* Bannière CTA */}
      <div className="flex flex-col items-center justify-between gap-4 rounded-2xl bg-gradient-to-r from-slate-800 to-slate-900 p-6 text-white sm:flex-row">
        <div>
          <h3 className="text-lg font-semibold">Prêt à ajouter du contenu ?</h3>
          <p className="text-sm text-slate-300">
            Créez une formation ou ajoutez un livre pour enrichir la bibliothèque.
          </p>
        </div>
        <Link
          href="/admin/formations"
          className="rounded-lg bg-white px-4 py-2 text-sm font-medium text-slate-900 hover:bg-slate-100"
        >
          Commencer →
        </Link>
      </div>
    </div>
  );
}