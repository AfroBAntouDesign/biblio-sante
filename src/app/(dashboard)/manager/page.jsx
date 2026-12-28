// src/app/(dashboard)/manager/page.jsx
import { requireRole } from "@/lib/require-role";

export default async function ManagerPage() {
  const session = await requireRole(["MANAGER", "SUPERADMIN"]);
  return (
    <div>
      <h1 className="text-2xl font-bold text-slate-800">Espace Manager</h1>
      <p className="mt-2 text-slate-500">Bienvenue {session.user.name}.</p>
    </div>
  );
}