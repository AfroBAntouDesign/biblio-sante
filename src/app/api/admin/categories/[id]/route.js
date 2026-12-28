// src/app/api/admin/categories/[id]/route.js
import { auth } from "@/lib/auth";
import clientPromise from "@/lib/mongodb";
import { NextResponse } from "next/server";
import { ObjectId } from "mongodb";

// PATCH : modifier une catégorie
export async function PATCH(req, { params }) {
  const session = await auth();
  if (session?.user?.role !== "SUPERADMIN") {
    return NextResponse.json({ error: "Accès refusé." }, { status: 403 });
  }

  try {
    const { id } = await params;
    if (!ObjectId.isValid(id)) {
      return NextResponse.json({ error: "ID invalide." }, { status: 400 });
    }

    const { name, description } = await req.json();
    const update = { updatedAt: new Date() };
    if (name) update.name = name.trim();
    if (description !== undefined) update.description = description.trim();

    const client = await clientPromise;
    const result = await client
      .db()
      .collection("categories")
      .updateOne({ _id: new ObjectId(id) }, { $set: update });

    if (result.matchedCount === 0) {
      return NextResponse.json({ error: "Catégorie introuvable." }, { status: 404 });
    }

    return NextResponse.json({ success: true });
  } catch (error) {
    console.error("❌ Erreur PATCH category:", error);
    return NextResponse.json({ error: "Erreur serveur." }, { status: 500 });
  }
}

// DELETE : supprimer une catégorie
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

    const client = await clientPromise;
    const db = client.db();

    // Vérifier qu'aucun livre/formation n'utilise cette catégorie
    const category = await db.collection("categories").findOne({ _id: new ObjectId(id) });
    if (!category) {
      return NextResponse.json({ error: "Catégorie introuvable." }, { status: 404 });
    }

    const booksCount = await db.collection("books").countDocuments({ categoryId: id });
    const formationsCount = await db.collection("formations").countDocuments({ categoryId: id });
    if (booksCount > 0 || formationsCount > 0) {
      return NextResponse.json(
        { error: `Impossible : ${booksCount} livre(s) et ${formationsCount} formation(s) utilisent cette catégorie.` },
        { status: 409 }
      );
    }

    await db.collection("categories").deleteOne({ _id: new ObjectId(id) });
    return NextResponse.json({ success: true });
  } catch (error) {
    console.error("❌ Erreur DELETE category:", error);
    return NextResponse.json({ error: "Erreur serveur." }, { status: 500 });
  }
}