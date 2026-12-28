// src/app/(public)/layout.jsx
import Link from "next/link";

export default function PublicLayout({ children }) {
  return (
    <div className="min-h-screen bg-slate-50">
      {/* Navbar publique */}
      <header className="sticky top-0 z-40 border-b border-slate-200 bg-white/90 backdrop-blur">
        <div className="mx-auto flex max-w-7xl items-center justify-between px-4 py-3 md:px-6">
          <Link href="/" className="flex items-center gap-2">
            <div className="flex h-9 w-9 items-center justify-center rounded-lg bg-blue-600 font-bold text-white">
              BS
            </div>
            <span className="text-lg font-bold text-slate-800">
              BIBLIO <span className="text-blue-600">SANTÉ</span>
            </span>
          </Link>
          <nav className="flex items-center gap-2 sm:gap-4">
            <Link href="/livres" className="text-sm font-medium text-slate-700 hover:text-blue-600">
              Livres
            </Link>
            <Link href="/formations" className="text-sm font-medium text-slate-700 hover:text-blue-600">
              Formations
            </Link>
            <Link
              href="/login"
              className="rounded-lg border border-slate-300 px-3 py-1.5 text-sm font-medium text-slate-700 hover:bg-slate-50"
            >
              Connexion
            </Link>
            <Link
              href="/register"
              className="rounded-lg bg-blue-600 px-3 py-1.5 text-sm font-medium text-white hover:bg-blue-700"
            >
              Inscription
            </Link>
          </nav>
        </div>
      </header>
      <main className="mx-auto max-w-7xl px-4 py-8 md:px-6">{children}</main>
      <footer className="mt-12 border-t border-slate-200 py-6 text-center text-sm text-slate-500">
        © {new Date().getFullYear()} BIBLIO SANTÉ — La connaissance médicale à portée de main.
      </footer>
    </div>
  );
}