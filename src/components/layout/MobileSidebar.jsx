// src/components/layout/MobileSidebar.jsx
"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { Icon } from "./Icons";
import { getLinksForRole } from "./navConfig";

export default function MobileSidebar({ role, isOpen, onClose }) {
  const pathname = usePathname();
  const links = getLinksForRole(role);

  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 z-50 flex md:hidden">
      <div className="fixed inset-0 bg-black/50" onClick={onClose} aria-hidden="true" />
      <aside className="relative z-50 flex w-64 flex-col bg-white">
        <div className="flex h-16 items-center justify-between border-b border-slate-200 px-6">
          <Link href="/dashboard" className="flex items-center gap-2">
            <div className="flex h-8 w-8 items-center justify-center rounded-lg bg-blue-600 font-bold text-white">
              BS
            </div>
            <span className="text-lg font-bold text-slate-800">
              BIBLIO <span className="text-blue-600">SANTÉ</span>
            </span>
          </Link>
          <button onClick={onClose} className="text-slate-500 hover:text-slate-700" aria-label="Fermer">
            <Icon name="close" className="h-6 w-6" />
          </button>
        </div>

        <nav className="flex-1 space-y-1 p-4">
          {links.map((link) => {
            const isActive = pathname === link.href ||
              (link.href !== "/dashboard" && pathname.startsWith(link.href));
            return (
              <Link
                key={link.href}
                href={link.href}
                onClick={onClose}
                className={`flex items-center gap-3 rounded-lg px-4 py-2.5 text-sm font-medium transition-colors ${
                  isActive
                    ? "bg-blue-50 text-blue-600"
                    : "text-slate-700 hover:bg-slate-50 hover:text-blue-600"
                }`}
              >
                <Icon name={link.icon} className="h-5 w-5" />
                {link.label}
              </Link>
            );
          })}
        </nav>
      </aside>
    </div>
  );
}