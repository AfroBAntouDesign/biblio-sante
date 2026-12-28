// src/app/(dashboard)/admin/utilisateurs/page.jsx
"use client";

import { useEffect, useState } from "react";
import Modal from "@/components/admin/Modal";
import DataTable from "@/components/admin/DataTable";

const ROLES = ["CLIENT", "MANAGER", "SUPERADMIN"];

const ROLE_COLORS = {
  SUPERADMIN: "bg-red-100 text-red-700",
  MANAGER: "bg-purple-100 text-purple-700",
  CLIENT: "bg-blue-100 text-blue-700",
};

export default function UtilisateursPage() {
  const [users, setUsers] = useState([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState("");
  const [filterRole, setFilterRole] = useState("");
  const [modalOpen, setModalOpen] = useState(false);
  const [editingUser, setEditingUser] = useState(null);
  const [error, setError] = useState("");
  const [submitting, setSubmitting] = useState(false);

  async function loadUsers() {
    setLoading(true);
    const params = new URLSearchParams();
    if (search) params.set("search", search);
    if (filterRole) params.set("role", filterRole);
    const res = await fetch(`/api/admin/users?${params}`);
    const data = await res.json();
    setUsers(data.users || []);
    setLoading(false);
  }

  useEffect(() => {
    loadUsers();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [filterRole]);

  function openCreate() {
    setEditingUser(null);
    setError("");
    setModalOpen(true);
  }

  function openEdit(user) {
    setEditingUser(user);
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
      email: formData.get("email"),
      role: formData.get("role"),
    };
    const pwd = formData.get("password");
    if (pwd) payload.password = pwd;

    const url = editingUser
      ? `/api/admin/users/${editingUser._id}`
      : "/api/admin/users";
    const method = editingUser ? "PATCH" : "POST";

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
    loadUsers();
  }

  async function handleDelete(user) {
    if (!confirm(`Supprimer ${user.email} ?`)) return;
    const res = await fetch(`/api/admin/users/${user._id}`, { method: "DELETE" });
    if (res.ok) loadUsers();
    else alert("Erreur lors de la suppression.");
  }

  return (
    <div className="space-y-6">
      {/* 📌 Header responsive : titre + bouton */}
      <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h1 className="text-2xl font-bold text-slate-800">Utilisateurs</h1>
          <p className="text-sm text-slate-500">{users.length} compte(s)</p>
        </div>
        <button
          onClick={openCreate}
          className="w-full rounded-lg bg-blue-600 px-4 py-2 text-sm font-medium text-white hover:bg-blue-700 sm:w-auto"
        >
          + Nouvel utilisateur
        </button>
      </div>

      {/* 📌 Filtres responsive */}
      <div className="flex flex-col gap-3 sm:flex-row">
        <input
          type="text"
          placeholder="Rechercher nom ou email..."
          value={search}
          onChange={(e) => setSearch(e.target.value)}
          onKeyDown={(e) => e.key === "Enter" && loadUsers()}
          className="flex-1 rounded-lg border border-slate-300 px-4 py-2 text-sm text-slate-900 placeholder:text-slate-400 focus:border-blue-500 focus:outline-none"
        />
        <div className="flex gap-3">
          <select
            value={filterRole}
            onChange={(e) => setFilterRole(e.target.value)}
            className="flex-1 rounded-lg border border-slate-300 px-4 py-2 text-sm text-slate-900 sm:flex-none"
          >
            <option value="">Tous les rôles</option>
            {ROLES.map((r) => (
              <option key={r} value={r}>{r}</option>
            ))}
          </select>
          <button
            onClick={loadUsers}
            className="rounded-lg border border-slate-300 px-4 py-2 text-sm text-slate-700 hover:bg-slate-50"
          >
            Rechercher
          </button>
        </div>
      </div>

      {/* 📌 Tableau (desktop) + Cartes (mobile) */}
      {loading ? (
        <div className="flex h-40 items-center justify-center">
          <div className="h-8 w-8 animate-spin rounded-full border-4 border-blue-600 border-t-transparent" />
        </div>
      ) : (
        <DataTable
          columns={[
            { key: "name", label: "Nom" },
            { key: "email", label: "Email" },
            {
              key: "role",
              label: "Rôle",
              render: (row) => (
                <span className={`rounded-full px-2 py-1 text-xs font-medium ${ROLE_COLORS[row.role]}`}>
                  {row.role}
                </span>
              ),
            },
            {
              key: "createdAt",
              label: "Inscription",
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
          data={users}
          emptyMessage="Aucun utilisateur trouvé."
          mobileCardRender={(row) => (
            <div className="space-y-3">
              {/* Header de la carte : avatar + nom + rôle */}
              <div className="flex items-center gap-3">
                <div className="flex h-10 w-10 items-center justify-center rounded-full bg-blue-100 font-semibold text-blue-700">
                  {(row.name || "U").charAt(0).toUpperCase()}
                </div>
                <div className="min-w-0 flex-1">
                  <p className="truncate text-sm font-semibold text-slate-900">
                    {row.name || "Sans nom"}
                  </p>
                  <p className="truncate text-xs text-slate-500">{row.email}</p>
                </div>
                <span className={`rounded-full px-2 py-1 text-xs font-medium ${ROLE_COLORS[row.role]}`}>
                  {row.role}
                </span>
              </div>

              {/* Date d'inscription */}
              <div className="flex justify-between text-xs text-slate-500">
                <span>Inscription</span>
                <span className="text-slate-700">
                  {row.createdAt ? new Date(row.createdAt).toLocaleDateString("fr-FR") : "—"}
                </span>
              </div>

              {/* Actions */}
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

      {/* 📌 Modal responsive */}
      <Modal
        isOpen={modalOpen}
        onClose={() => setModalOpen(false)}
        title={editingUser ? "Modifier l'utilisateur" : "Nouvel utilisateur"}
      >
        {error && (
          <p className="mb-4 rounded bg-red-50 p-3 text-sm text-red-600">{error}</p>
        )}
        <form onSubmit={handleSubmit} className="space-y-4">
          <div>
            <label className="block text-sm font-medium text-slate-700">Nom</label>
            <input
              name="name"
              defaultValue={editingUser?.name || ""}
              required
              className="mt-1 block w-full rounded-md border border-slate-300 px-3 py-2 text-sm text-slate-900 placeholder:text-slate-400 focus:border-blue-500 focus:outline-none"
            />
          </div>
          <div>
            <label className="block text-sm font-medium text-slate-700">Email</label>
            <input
              name="email"
              type="email"
              defaultValue={editingUser?.email || ""}
              required
              className="mt-1 block w-full rounded-md border border-slate-300 px-3 py-2 text-sm text-slate-900 placeholder:text-slate-400 focus:border-blue-500 focus:outline-none"
            />
          </div>
          <div>
            <label className="block text-sm font-medium text-slate-700">
              Mot de passe{" "}
              {editingUser && (
                <span className="text-xs text-slate-400">(laisser vide pour ne pas changer)</span>
              )}
            </label>
            <input
              name="password"
              type="password"
              minLength={6}
              className="mt-1 block w-full rounded-md border border-slate-300 px-3 py-2 text-sm text-slate-900 placeholder:text-slate-400 focus:border-blue-500 focus:outline-none"
            />
          </div>
          <div>
            <label className="block text-sm font-medium text-slate-700">Rôle</label>
            <select
              name="role"
              defaultValue={editingUser?.role || "CLIENT"}
              className="mt-1 block w-full rounded-md border border-slate-300 px-3 py-2 text-sm text-slate-900"
            >
              {ROLES.map((r) => (
                <option key={r} value={r}>{r}</option>
              ))}
            </select>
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
              {submitting ? "..." : editingUser ? "Enregistrer" : "Créer"}
            </button>
          </div>
        </form>
      </Modal>
    </div>
  );
}