// src/components/layout/Sidebar.jsx
"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { Icon } from "./Icons";
import { getLinksForRole } from "./navConfig";

export default function Sidebar({ role = "CLIENT" }) {
  const pathname = usePathname();
  const links = getLinksForRole(role);

  return (
    <aside className="hidden w-64 flex-col border-r border-slate-200 bg-white md:flex">
      <div className="flex h-16 items-center border-b border-slate-200 px-6">
        <Link href="/dashboard" className="flex items-center gap-2">
          <div className="flex h-8 w-8 items-center justify-center rounded-lg bg-blue-600 font-bold text-white">
            BS
          </div>
          <span className="text-lg font-bold text-slate-800">
            BIBLIO <span className="text-blue-600">SANTÉ</span>
          </span>
        </Link>
      </div>

      <nav className="flex-1 space-y-1 p-4">
        {links.map((link) => {
          const isActive = pathname === link.href ||
            (link.href !== "/dashboard" && pathname.startsWith(link.href));
          return (
            <Link
              key={link.href}
              href={link.href}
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

      <div className="border-t border-slate-200 p-4">
        <div className="flex items-center gap-2 rounded-lg bg-slate-50 px-3 py-2">
          <Icon name="user" className="h-4 w-4 text-slate-500" />
          <span className="text-xs font-medium text-slate-600">Rôle : {role}</span>
        </div>
      </div>
    </aside>
  );
}