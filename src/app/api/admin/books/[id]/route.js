// src/app/api/admin/books/[id]/route.js
import { auth } from "@/lib/auth";
import clientPromise from "@/lib/mongodb";
import { NextResponse } from "next/server";
import { ObjectId } from "mongodb";
import { unlink } from "fs/promises";
import path from "path";

// PATCH : modifier un livre
export async function PATCH(req, { params }) {
  const session = await auth();
  if (session?.user?.role !== "SUPERADMIN" && session?.user?.role !== "MANAGER") {
    return NextResponse.json({ error: "Accès refusé." }, { status: 403 });
  }

  try {
    const { id } = await params;
    if (!ObjectId.isValid(id)) {
      return NextResponse.json({ error: "ID invalide." }, { status: 400 });
    }

    const body = await req.json();
    const update = { updatedAt: new Date() };
    ["title", "author", "description", "categoryId", "fileUrl", "fileType", "price", "isFree", "isPublished"].forEach((k) => {
      if (body[k] !== undefined) update[k] = body[k];
    });

    const client = await clientPromise;
    const result = await client.db().collection("books").updateOne(
      { _id: new ObjectId(id) },
      { $set: update }
    );

    if (result.matchedCount === 0) {
      return NextResponse.json({ error: "Livre introuvable." }, { status: 404 });
    }

    return NextResponse.json({ success: true });
  } catch (error) {
    console.error("❌ Erreur PATCH book:", error);
    return NextResponse.json({ error: "Erreur serveur." }, { status: 500 });
  }
}

// DELETE : supprimer un livre
export async function DELETE(req, { params }) {
  const session = await auth();
  if (session?.user?.role !== "SUPERADMIN" && session?.user?.role !== "MANAGER") {
    return NextResponse.json({ error: "Accès refusé." }, { status: 403 });
  }

  try {
    const { id } = await params;
    if (!ObjectId.isValid(id)) {
      return NextResponse.json({ error: "ID invalide." }, { status: 400 });
    }

    const client = await clientPromise;
    const db = client.db();
    const book = await db.collection("books").findOne({ _id: new ObjectId(id) });

    if (!book) {
      return NextResponse.json({ error: "Livre introuvable." }, { status: 404 });
    }

    // Supprimer le fichier physique si local
    if (book.fileUrl?.startsWith("/uploads/")) {
      const filepath = path.join(process.cwd(), "public", book.fileUrl);
      try { await unlink(filepath); } catch { /* ignore */ }
    }

    await db.collection("books").deleteOne({ _id: new ObjectId(id) });
    return NextResponse.json({ success: true });
  } catch (error) {
    console.error("❌ Erreur DELETE book:", error);
    return NextResponse.json({ error: "Erreur serveur." }, { status: 500 });
  }
}