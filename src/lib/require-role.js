// src/lib/require-role.js
import { auth } from "@/lib/auth";
import { redirect } from "next/navigation";

export async function requireRole(allowedRoles) {
  const session = await auth();
  if (!session?.user) {
    redirect("/login");
  }
  if (!allowedRoles.includes(session.user.role)) {
    redirect("/dashboard?error=forbidden");
  }
  return session;
}