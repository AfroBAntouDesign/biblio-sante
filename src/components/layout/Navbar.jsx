// src/components/layout/Navbar.jsx
"use client";

import LogoutButton from "@/components/LogoutButton";
import { Icon } from "./Icons";

export default function Navbar({ user, onMenuClick }) {
  return (
    <header className="flex h-16 items-center justify-between border-b border-slate-200 bg-white px-4 md:px-6">
      <button
        onClick={onMenuClick}
        className="text-slate-600 hover:text-slate-900 md:hidden"
        aria-label="Ouvrir le menu"
      >
        <Icon name="menu" className="h-6 w-6" />
      </button>

      <div className="hidden md:block">
        <input
          type="search"
          placeholder="Rechercher un livre, une formation..."
          className="w-80 rounded-lg border border-slate-200 bg-slate-50 px-4 py-2 text-sm text-slate-900 placeholder:text-slate-400 focus:border-blue-500 focus:outline-none focus:ring-1 focus:ring-blue-500"
        />
      </div>

      <div className="flex items-center gap-4">
        <div className="hidden text-right sm:block">
          <p className="text-sm font-medium text-slate-800">
            {user?.name || "Utilisateur"}
          </p>
          <p className="text-xs text-slate-500">{user?.email || ""}</p>
        </div>

        {/* Avatar */}
        <div className="flex h-9 w-9 items-center justify-center overflow-hidden rounded-full bg-blue-100 text-sm font-semibold text-blue-700">
          {user?.image ? (
            <img
              src={user.image}
              alt={user.name || "Avatar"}
              className="h-full w-full object-cover"
            />
          ) : (
            (user?.name || "U").charAt(0).toUpperCase()
          )}
        </div>

        <LogoutButton />
      </div>
    </header>
  );
}