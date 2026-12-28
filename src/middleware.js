// src/middleware.js
import NextAuth from "next-auth";
import authConfig from "@/lib/auth.config";
import { NextResponse } from "next/server";

const { auth } = NextAuth(authConfig);

// Routes totalement publiques (visiteurs autorisés)
const PUBLIC_ROUTES = ["/", "/login", "/register", "/livres", "/formations"];

// Routes publiques avec sous-chemins (préfixes)
const PUBLIC_PREFIXES = ["/livres/", "/formations/"];

export default auth((req) => {
  const { nextUrl } = req;
  const path = nextUrl.pathname;
  const isLoggedIn = !!req.auth;

  // 1. Vérifier si la route est publique
  const isPublic =
    PUBLIC_ROUTES.includes(path) ||
    PUBLIC_PREFIXES.some((prefix) => path.startsWith(prefix));

  if (isPublic) {
    // Si connecté et tente d'aller sur login/register → dashboard
    if (isLoggedIn && (path === "/login" || path === "/register")) {
      return NextResponse.redirect(new URL("/dashboard", nextUrl));
    }
    return NextResponse.next();
  }

  // 2. Routes protégées : non connecté → login
  if (!isLoggedIn) {
    const loginUrl = new URL("/login", nextUrl);
    loginUrl.searchParams.set("callbackUrl", path);
    return NextResponse.redirect(loginUrl);
  }

  // 3. Connecté : accès autorisé (la vérification de rôle se fait dans les pages)
  return NextResponse.next();
});

export const config = {
  matcher: [
    "/((?!api|_next/static|_next/image|favicon.ico|.*\\.(?:svg|png|jpg|jpeg|gif|webp|ico|woff|woff2|ttf|css|js)$).*)",
  ],
};