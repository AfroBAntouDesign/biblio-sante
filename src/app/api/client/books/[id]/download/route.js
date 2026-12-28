// src/app/api/client/books/[id]/download/route.js
import { auth } from "@/lib/auth";
import clientPromise from "@/lib/mongodb";
import { NextResponse } from "next/server";
import { ObjectId } from "mongodb";

export async function GET(req, { params }) {
  const session = await auth();
  if (!session?.user) {
    return NextResponse.json({ error: "Non connecté." }, { status: 401 });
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

    // Vérifier l'accès
    if (!book.isFree && !["SUPERADMIN", "MANAGER"].includes(session.user.role)) {
      const purchase = await db.collection("orders").findOne({
        userId: session.user.id,
        itemType: "book",
        itemId: id,
        status: "SUCCESS",
      });
      if (!purchase) {
        return NextResponse.json({ error: "Achat requis." }, { status: 403 });
      }
    }

    return NextResponse.json({
      book: {
        id: book._id.toString(),
        title: book.title,
        author: book.author,
        fileUrl: book.fileUrl,
        fileType: book.fileType,
      },
    });
  } catch (error) {
    console.error("❌ Erreur download book:", error);
    return NextResponse.json({ error: "Erreur serveur." }, { status: 500 });
  }
}