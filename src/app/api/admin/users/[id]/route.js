// src/app/api/admin/users/[id]/route.js
import { auth } from "@/lib/auth";
import clientPromise from "@/lib/mongodb";
import bcrypt from "bcryptjs";
import { NextResponse } from "next/server";
import { ObjectId } from "mongodb";

// PATCH : modifier un utilisateur
export async function PATCH(req, { params }) {
  const session = await auth();
  if (session?.user?.role !== "SUPERADMIN") {
    return NextResponse.json({ error: "Accès refusé." }, { status: 403 });
  }

  try {
    const { id } = await params;
    const body = await req.json();

    if (!ObjectId.isValid(id)) {
      return NextResponse.json({ error: "ID invalide." }, { status: 400 });
    }

    const update = { updatedAt: new Date() };
    if (body.name) update.name = body.name;
    if (body.email) update.email = body.email;
    if (body.role && ["CLIENT", "MANAGER", "SUPERADMIN"].includes(body.role)) {
      update.role = body.role;
    }
    if (body.password) {
      if (body.password.length < 6) {
        return NextResponse.json({ error: "Mot de passe trop court." }, { status: 400 });
      }
      update.password = await bcrypt.hash(body.password, 10);
    }

    const client = await clientPromise;
    const result = await client
      .db()
      .collection("users")
      .updateOne({ _id: new ObjectId(id) }, { $set: update });

    if (result.matchedCount === 0) {
      return NextResponse.json({ error: "Utilisateur introuvable." }, { status: 404 });
    }

    return NextResponse.json({ success: true });
  } catch (error) {
    console.error("❌ Erreur PATCH user:", error);
    return NextResponse.json({ error: "Erreur serveur." }, { status: 500 });
  }
}

// DELETE : supprimer un utilisateur
export async function DELETE(req, { params }) {
  const session = await auth();
  if (session?.user?.role !== "SUPERADMIN") {
    return NextResponse.json({ error: "Accès refusé." }, { status: 403 });
  }

  try {
    const { id } = await params;

    if (!ObjectId.isValid(id)) {
      return NextResponse.json({ error: "ID invalide." }, { status: 400 });
    }

    // Empêcher l'auto-suppression
    if (id === session.user.id) {
      return NextResponse.json({ error: "Impossible de supprimer son propre compte." }, { status: 400 });
    }

    const client = await clientPromise;
    const result = await client
      .db()
      .collection("users")
      .deleteOne({ _id: new ObjectId(id) });

    if (result.deletedCount === 0) {
      return NextResponse.json({ error: "Utilisateur introuvable." }, { status: 404 });
    }

    return NextResponse.json({ success: true });
  } catch (error) {
    console.error("❌ Erreur DELETE user:", error);
    return NextResponse.json({ error: "Erreur serveur." }, { status: 500 });
  }
}