// src/app/page.jsx
import Link from "next/link";

export default function HomePage() {
  return (
    <div className="min-h-screen bg-white">
      {/* ============ NAVBAR PUBLIQUE ============ */}
      <header className="sticky top-0 z-40 border-b border-slate-200 bg-white/90 backdrop-blur">
        <div className="mx-auto flex max-w-7xl items-center justify-between px-4 py-3 md:px-6">
          <Link href="/" className="flex items-center gap-2">
            <img
              src="/biblioLogo.jpeg"
              alt="BIBLIO SANTÉ"
              className="h-10 w-auto object-contain"
            />
            <span className="text-lg font-bold text-slate-800">
              BIBLIO <span className="text-blue-600">SANTÉ</span>
            </span>
          </Link>
          <nav className="flex items-center gap-2 sm:gap-3">
            <Link
              href="/livres"
              className="hidden text-sm font-medium text-slate-700 hover:text-blue-600 sm:block"
            >
              Livres
            </Link>
            <Link
              href="/formations"
              className="hidden text-sm font-medium text-slate-700 hover:text-blue-600 sm:block"
            >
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

      {/* ============ HERO ============ */}
      <section className="relative overflow-hidden">
        <div className="absolute inset-0 -z-10 bg-gradient-to-br from-blue-50 via-white to-indigo-50" />
        <div className="mx-auto max-w-7xl px-4 py-16 md:px-6 md:py-24">
          <div className="grid items-center gap-12 lg:grid-cols-2">
            {/* Texte */}
            <div>
              {/* Logo avant le texte de présentation */}
              <div className="mb-6 flex items-center gap-3">
                <img
                  src="/biblioLogo.jpeg"
                  alt="BIBLIO SANTÉ"
                  className="h-16 w-auto object-contain sm:h-20"
                />
                <div>
                  <p className="text-2xl font-bold text-slate-900 sm:text-3xl">
                    BIBLIO <span className="text-blue-600">SANTÉ</span>
                  </p>
                  <p className="text-xs font-medium text-slate-500 sm:text-sm">
                    La connaissance médicale à portée de main
                  </p>
                </div>
              </div>

              <span className="inline-flex items-center gap-2 rounded-full bg-blue-100 px-3 py-1 text-xs font-medium text-blue-700">
                🎓 Plateforme d'apprentissage médical
              </span>
              <h1 className="mt-4 text-4xl font-bold tracking-tight text-slate-900 sm:text-5xl lg:text-6xl">
                La connaissance médicale
                <br />
                <span className="text-blue-600">à portée de main</span>
              </h1>
              <p className="mt-6 max-w-xl text-lg text-slate-600">
                BIBLIO SANTÉ centralise les livres spécialisés, formations vidéo
                et évaluations en imagerie médicale. Apprenez à votre rythme,
                avec ou sans connexion Internet.
              </p>

              <div className="mt-8 flex flex-col gap-3 sm:flex-row">
                <Link
                  href="/register"
                  className="inline-flex items-center justify-center gap-2 rounded-lg bg-blue-600 px-6 py-3 text-base font-medium text-white shadow-lg transition hover:bg-blue-700"
                >
                  Commencer maintenant →
                </Link>
                <Link
                  href="/login"
                  className="inline-flex items-center justify-center gap-2 rounded-lg border border-slate-300 bg-white px-6 py-3 text-base font-medium text-slate-700 hover:bg-slate-50"
                >
                  J'ai déjà un compte
                </Link>
              </div>

              {/* Petites stats */}
              <div className="mt-10 grid grid-cols-3 gap-4 sm:max-w-md">
                <div>
                  <p className="text-2xl font-bold text-slate-900">📚</p>
                  <p className="mt-1 text-xs font-medium text-slate-600">
                    Bibliothèque spécialisée
                  </p>
                </div>
                <div>
                  <p className="text-2xl font-bold text-slate-900">🎥</p>
                  <p className="mt-1 text-xs font-medium text-slate-600">
                    Formations vidéo
                  </p>
                </div>
                <div>
                  <p className="text-2xl font-bold text-slate-900">📴</p>
                  <p className="mt-1 text-xs font-medium text-slate-600">
                    Mode hors-ligne
                  </p>
                </div>
              </div>
            </div>

            {/* Illustration / mockup */}
            <div className="relative">
              <div className="relative rounded-2xl border border-slate-200 bg-white p-6 shadow-2xl">
                {/* En-tête mock */}
                <div className="flex items-center justify-between border-b border-slate-100 pb-3">
                  <div className="flex items-center gap-2">
                    <div className="h-2.5 w-2.5 rounded-full bg-red-400" />
                    <div className="h-2.5 w-2.5 rounded-full bg-yellow-400" />
                    <div className="h-2.5 w-2.5 rounded-full bg-green-400" />
                  </div>
                  <span className="text-xs text-slate-400">BIBLIO SANTÉ</span>
                </div>

                {/* Contenu mock */}
                <div className="mt-4 space-y-3">
                  <div className="flex items-center gap-3 rounded-lg bg-blue-50 p-3">
                    <div className="flex h-10 w-10 items-center justify-center rounded-lg bg-blue-600 text-white">
                      📄
                    </div>
                    <div className="flex-1">
                      <p className="text-sm font-medium text-slate-800">
                        Échographie obstétricale
                      </p>
                      <p className="text-xs text-slate-500">Étape 1 sur 7 • En cours</p>
                    </div>
                  </div>
                  <div className="flex items-center gap-3 rounded-lg bg-purple-50 p-3">
                    <div className="flex h-10 w-10 items-center justify-center rounded-lg bg-purple-600 text-white">
                      🎥
                    </div>
                    <div className="flex-1">
                      <p className="text-sm font-medium text-slate-800">
                        Scanner cérébral
                      </p>
                      <p className="text-xs text-slate-500">2 étapes terminées</p>
                    </div>
                  </div>
                  <div className="flex items-center gap-3 rounded-lg bg-green-50 p-3">
                    <div className="flex h-10 w-10 items-center justify-center rounded-lg bg-green-600 text-white">
                      ✓
                    </div>
                    <div className="flex-1">
                      <p className="text-sm font-medium text-slate-800">
                        QCM réussi (85%)
                      </p>
                      <p className="text-xs text-slate-500">Mammographie</p>
                    </div>
                  </div>
                </div>
              </div>

              {/* Décorations flottantes */}
              <div className="absolute -top-4 -right-4 hidden rounded-xl bg-orange-500 px-4 py-2 text-white shadow-lg sm:block">
                <p className="text-xs font-semibold">📴 Hors-ligne</p>
              </div>
              <div className="absolute -bottom-4 -left-4 hidden rounded-xl bg-green-500 px-4 py-2 text-white shadow-lg sm:block">
                <p className="text-xs font-semibold">✅ Progressé</p>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* ============ COMMENT ÇA MARCHE ============ */}
      <section className="border-t border-slate-200 bg-slate-50 py-16 md:py-24">
        <div className="mx-auto max-w-7xl px-4 md:px-6">
          <div className="text-center">
            <span className="text-sm font-semibold uppercase tracking-wide text-blue-600">
              Comment ça marche
            </span>
            <h2 className="mt-2 text-3xl font-bold text-slate-900 md:text-4xl">
              Trois étapes pour commencer
            </h2>
            <p className="mx-auto mt-4 max-w-2xl text-slate-600">
              Un parcours simple, pensé pour les étudiants et professionnels
              en imagerie médicale.
            </p>
          </div>

          <div className="mt-12 grid gap-8 md:grid-cols-3">
            {/* Étape 1 */}
            <div className="relative rounded-2xl border border-slate-200 bg-white p-6 shadow-sm transition hover:shadow-md">
              <div className="mb-4 flex h-12 w-12 items-center justify-center rounded-xl bg-blue-100 text-2xl font-bold text-blue-600">
                1
              </div>
              <h3 className="text-lg font-semibold text-slate-900">
                Créez votre compte
              </h3>
              <p className="mt-2 text-sm text-slate-600">
                Inscription gratuite en 30 secondes. Renseignez votre spécialité
                et votre niveau pour personnaliser votre expérience.
              </p>
            </div>

            {/* Étape 2 */}
            <div className="relative rounded-2xl border border-slate-200 bg-white p-6 shadow-sm transition hover:shadow-md">
              <div className="mb-4 flex h-12 w-12 items-center justify-center rounded-xl bg-purple-100 text-2xl font-bold text-purple-600">
                2
              </div>
              <h3 className="text-lg font-semibold text-slate-900">
                Choisissez vos contenus
              </h3>
              <p className="mt-2 text-sm text-slate-600">
                Explorez la bibliothèque et les formations. Achetez à l'unité ou
                abonnez-vous pour tout débloquer.
              </p>
            </div>

            {/* Étape 3 */}
            <div className="relative rounded-2xl border border-slate-200 bg-white p-6 shadow-sm transition hover:shadow-md">
              <div className="mb-4 flex h-12 w-12 items-center justify-center rounded-xl bg-green-100 text-2xl font-bold text-green-600">
                3
              </div>
              <h3 className="text-lg font-semibold text-slate-900">
                Apprenez à votre rythme
              </h3>
              <p className="mt-2 text-sm text-slate-600">
                Suivez les étapes vidéo, téléchargez pour hors-ligne, répondez
                aux QCM et suivez votre progression.
              </p>
            </div>
          </div>
        </div>
      </section>

      {/* ============ FONCTIONNALITÉS ============ */}
      <section className="py-16 md:py-24">
        <div className="mx-auto max-w-7xl px-4 md:px-6">
          <div className="text-center">
            <span className="text-sm font-semibold uppercase tracking-wide text-blue-600">
              Fonctionnalités
            </span>
            <h2 className="mt-2 text-3xl font-bold text-slate-900 md:text-4xl">
              Tout ce qu'il faut pour apprendre
            </h2>
          </div>

          <div className="mt-12 grid gap-6 sm:grid-cols-2 lg:grid-cols-4">
            {[
              {
                icon: "📚",
                title: "Bibliothèque numérique",
                desc: "Livres PDF, documents et livres audio classés par spécialité.",
                color: "bg-blue-50",
              },
              {
                icon: "🎥",
                title: "Formations vidéo",
                desc: "Parcours structurés en étapes avec vidéos pratiques et TP.",
                color: "bg-purple-50",
              },
              {
                icon: "❓",
                title: "QCM interactifs",
                desc: "Évaluations avec correction immédiate et score de passage.",
                color: "bg-green-50",
              },
              {
                icon: "📴",
                title: "Mode hors-ligne",
                desc: "Téléchargez vos contenus et apprenez sans connexion Internet.",
                color: "bg-orange-50",
              },
              {
                icon: "📈",
                title: "Suivi de progression",
                desc: "Reprenez là où vous vous êtes arrêté, synchronisé entre appareils.",
                color: "bg-pink-50",
              },
              {
                icon: "💳",
                title: "Paiement Mobile Money",
                desc: "MTN MoMo et Orange Money intégrés pour acheter facilement.",
                color: "bg-yellow-50",
              },
              {
                icon: "🎯",
                title: "Parcours progressifs",
                desc: "Déblocage automatique des étapes ou par réussite aux QCM.",
                color: "bg-indigo-50",
              },
              {
                icon: "📱",
                title: "Multi-appareils",
                desc: "Utilisable sur smartphone, tablette et ordinateur.",
                color: "bg-slate-100",
              },
            ].map((f) => (
              <div
                key={f.title}
                className="rounded-xl border border-slate-200 bg-white p-5 transition hover:shadow-md"
              >
                <div
                  className={`mb-3 flex h-11 w-11 items-center justify-center rounded-lg ${f.color} text-xl`}
                >
                  {f.icon}
                </div>
                <h3 className="font-semibold text-slate-900">{f.title}</h3>
                <p className="mt-1 text-sm text-slate-600">{f.desc}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* ============ CTA FINAL ============ */}
      <section className="bg-gradient-to-r from-blue-600 to-indigo-700 py-16 md:py-20">
        <div className="mx-auto max-w-4xl px-4 text-center md:px-6">
          <h2 className="text-3xl font-bold text-white md:text-4xl">
            Prêt à commencer votre apprentissage ?
          </h2>
          <p className="mx-auto mt-4 max-w-2xl text-blue-100">
            Rejoignez des milliers d'étudiants et professionnels en imagerie
            médicale. Inscription gratuite, accès immédiat aux contenus gratuits.
          </p>
          <div className="mt-8 flex flex-col items-center justify-center gap-3 sm:flex-row">
            <Link
              href="/register"
              className="w-full rounded-lg bg-white px-6 py-3 text-base font-medium text-blue-700 shadow-lg hover:bg-blue-50 sm:w-auto"
            >
              Commencer maintenant →
            </Link>
            <Link
              href="/formations"
              className="w-full rounded-lg border border-white/30 bg-white/10 px-6 py-3 text-base font-medium text-white backdrop-blur hover:bg-white/20 sm:w-auto"
            >
              Découvrir les formations
            </Link>
          </div>
        </div>
      </section>

      {/* ============ FOOTER ============ */}
      <footer className="border-t border-slate-200 bg-white py-10">
        <div className="mx-auto max-w-7xl px-4 md:px-6">
          <div className="flex flex-col items-center justify-between gap-4 sm:flex-row">
            <div className="flex items-center gap-2">
              <img
                src="/biblioLogo.jpeg"
                alt="BIBLIO SANTÉ"
                className="h-8 w-auto object-contain"
              />
              <span className="text-sm font-bold text-slate-800">
                BIBLIO <span className="text-blue-600">SANTÉ</span>
              </span>
            </div>
            <nav className="flex flex-wrap items-center gap-4 text-sm text-slate-600">
              <Link href="/livres" className="hover:text-blue-600">
                Livres
              </Link>
              <Link href="/formations" className="hover:text-blue-600">
                Formations
              </Link>
              <Link href="/login" className="hover:text-blue-600">
                Connexion
              </Link>
              <Link href="/register" className="hover:text-blue-600">
                Inscription
              </Link>
            </nav>
          </div>
          <p className="mt-6 text-center text-xs text-slate-500">
            © {new Date().getFullYear()} BIBLIO SANTÉ — La connaissance médicale à portée de main.
          </p>
        </div>
      </footer>
    </div>
  );
}