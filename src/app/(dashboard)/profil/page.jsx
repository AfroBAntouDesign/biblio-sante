// src/app/(dashboard)/profil/page.jsx
"use client";

import { useEffect, useState } from "react";
import { useSession } from "next-auth/react";
import { useRouter } from "next/navigation";
import AvatarUploader from "@/components/client/AvatarUploader";

export default function ProfilPage() {
  const { data: session, status, update } = useSession();
  const router = useRouter();
  const [user, setUser] = useState(null);
  const [loading, setLoading] = useState(true);

  // Formulaire infos
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [infoMsg, setInfoMsg] = useState(null);
  const [infoLoading, setInfoLoading] = useState(false);

  // Formulaire mot de passe
  const [currentPassword, setCurrentPassword] = useState("");
  const [newPassword, setNewPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [pwdMsg, setPwdMsg] = useState(null);
  const [pwdLoading, setPwdLoading] = useState(false);

  async function load() {
    const res = await fetch("/api/client/profile");
    if (!res.ok) {
      if (res.status === 401) router.push("/login");
      return;
    }
    const data = await res.json();
    setUser(data.user);
    setName(data.user.name || "");
    setEmail(data.user.email || "");
    setLoading(false);
  }

  useEffect(() => {
    if (status === "unauthenticated") router.push("/login");
    if (status === "authenticated") load();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [status]);

  async function handleInfoSubmit(e) {
    e.preventDefault();
    setInfoMsg(null);
    setInfoLoading(true);
    const res = await fetch("/api/client/profile", {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ name, email }),
    });
    const data = await res.json();
    setInfoLoading(false);
    if (!res.ok) {
      setInfoMsg({ type: "error", text: data.error || "Erreur." });
      return;
    }
    setInfoMsg({ type: "success", text: "Profil mis à jour." });
    await update({ name, email });
    load();
  }

  async function handlePwdSubmit(e) {
    e.preventDefault();
    setPwdMsg(null);
    if (newPassword !== confirmPassword) {
      setPwdMsg({ type: "error", text: "Les mots de passe ne correspondent pas." });
      return;
    }
    setPwdLoading(true);
    const res = await fetch("/api/client/profile", {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ currentPassword, newPassword }),
    });
    const data = await res.json();
    setPwdLoading(false);
    if (!res.ok) {
      setPwdMsg({ type: "error", text: data.error || "Erreur." });
      return;
    }
    setPwdMsg({ type: "success", text: "Mot de passe modifié." });
    setCurrentPassword("");
    setNewPassword("");
    setConfirmPassword("");
  }

  if (loading) {
    return (
      <div className="flex h-40 items-center justify-center">
        <div className="h-8 w-8 animate-spin rounded-full border-4 border-blue-600 border-t-transparent" />
      </div>
    );
  }
  if (!user) return null;

  return (
    <div className="mx-auto max-w-3xl space-y-6">
      <div>
        <h1 className="text-2xl font-bold text-slate-800">Mon profil</h1>
        <p className="text-sm text-slate-500">Gérez vos informations personnelles et votre sécurité.</p>
      </div>

      {/* Avatar + rôle */}
      <div className="flex flex-col items-center gap-4 rounded-2xl border border-slate-200 bg-white p-6 sm:flex-row">
        <AvatarUploader
          currentImage={user.image}
          name={user.name}
          onUploaded={(url) => {
            setUser({ ...user, image: url });
            update({ image: url });
          }}
        />
        <div className="flex-1 text-center sm:text-left">
          <p className="text-lg font-semibold text-slate-900">{user.name}</p>
          <p className="text-sm text-slate-500">{user.email}</p>
          <span className="mt-2 inline-block rounded-full bg-blue-50 px-3 py-1 text-xs font-medium text-blue-700">
            {user.role}
          </span>
          {user.createdAt && (
            <p className="mt-1 text-xs text-slate-400">
              Membre depuis {new Date(user.createdAt).toLocaleDateString("fr-FR")}
            </p>
          )}
        </div>
      </div>

      {/* Infos */}
      <form onSubmit={handleInfoSubmit} className="rounded-2xl border border-slate-200 bg-white p-6 space-y-4">
        <h2 className="text-lg font-semibold text-slate-800">Informations personnelles</h2>
        {infoMsg && (
          <p className={`rounded-lg p-3 text-sm ${infoMsg.type === "success" ? "bg-green-50 text-green-700" : "bg-red-50 text-red-600"}`}>
            {infoMsg.text}
          </p>
        )}
        <div>
          <label className="block text-sm font-medium text-slate-700">Nom complet</label>
          <input
            value={name}
            onChange={(e) => setName(e.target.value)}
            className="mt-1 block w-full rounded-md border border-slate-300 px-3 py-2 text-sm text-slate-900"
            required
          />
        </div>
        <div>
          <label className="block text-sm font-medium text-slate-700">Email</label>
          <input
            type="email"
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            className="mt-1 block w-full rounded-md border border-slate-300 px-3 py-2 text-sm text-slate-900"
            required
          />
        </div>
        <div className="flex justify-end">
          <button
            type="submit"
            disabled={infoLoading}
            className="rounded-lg bg-blue-600 px-4 py-2 text-sm font-medium text-white hover:bg-blue-700 disabled:opacity-50"
          >
            {infoLoading ? "Enregistrement..." : "Enregistrer"}
          </button>
        </div>
      </form>

      {/* Mot de passe */}
      <form onSubmit={handlePwdSubmit} className="rounded-2xl border border-slate-200 bg-white p-6 space-y-4">
        <h2 className="text-lg font-semibold text-slate-800">Changer le mot de passe</h2>
        {pwdMsg && (
          <p className={`rounded-lg p-3 text-sm ${pwdMsg.type === "success" ? "bg-green-50 text-green-700" : "bg-red-50 text-red-600"}`}>
            {pwdMsg.text}
          </p>
        )}
        <div>
          <label className="block text-sm font-medium text-slate-700">Mot de passe actuel</label>
          <input
            type="password"
            value={currentPassword}
            onChange={(e) => setCurrentPassword(e.target.value)}
            className="mt-1 block w-full rounded-md border border-slate-300 px-3 py-2 text-sm text-slate-900"
          />
        </div>
        <div className="grid gap-3 sm:grid-cols-2">
          <div>
            <label className="block text-sm font-medium text-slate-700">Nouveau mot de passe</label>
            <input
              type="password"
              value={newPassword}
              onChange={(e) => setNewPassword(e.target.value)}
              minLength={6}
              className="mt-1 block w-full rounded-md border border-slate-300 px-3 py-2 text-sm text-slate-900"
            />
          </div>
          <div>
            <label className="block text-sm font-medium text-slate-700">Confirmer</label>
            <input
              type="password"
              value={confirmPassword}
              onChange={(e) => setConfirmPassword(e.target.value)}
              minLength={6}
              className="mt-1 block w-full rounded-md border border-slate-300 px-3 py-2 text-sm text-slate-900"
            />
          </div>
        </div>
        <div className="flex justify-end">
          <button
            type="submit"
            disabled={pwdLoading || !currentPassword || !newPassword}
            className="rounded-lg bg-slate-800 px-4 py-2 text-sm font-medium text-white hover:bg-slate-900 disabled:opacity-50"
          >
            {pwdLoading ? "..." : "Changer le mot de passe"}
          </button>
        </div>
      </form>
    </div>
  );
}