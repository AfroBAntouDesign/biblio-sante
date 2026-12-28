// src/app/api/client/access/[type]/[id]/route.js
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
    const { type, id } = await params;
    if (!["book", "formation"].includes(type)) {
      return NextResponse.json({ error: "Type invalide." }, { status: 400 });
    }
    if (!ObjectId.isValid(id)) {
      return NextResponse.json({ error: "ID invalide." }, { status: 400 });
    }

    const client = await clientPromise;
    const db = client.db();
    const collection = type === "book" ? "books" : "formations";
    const item = await db.collection(collection).findOne({ _id: new ObjectId(id) });

    if (!item) {
      return NextResponse.json({ error: "Contenu introuvable." }, { status: 404 });
    }

    // Accès libre si gratuit ou si SUPERADMIN/MANAGER
    if (item.isFree || ["SUPERADMIN", "MANAGER"].includes(session.user.role)) {
      return NextResponse.json({ hasAccess: true, item });
    }

    // Vérifier achat
    const purchase = await db.collection("orders").findOne({
      userId: session.user.id,
      itemType: type,
      itemId: id,
      status: "SUCCESS",
    });

    if (!purchase) {
      return NextResponse.json({ hasAccess: false, error: "Achat requis." }, { status: 403 });
    }

    return NextResponse.json({ hasAccess: true, item });
  } catch (error) {
    console.error("❌ Erreur access:", error);
    return NextResponse.json({ error: "Erreur serveur." }, { status: 500 });
  }
}