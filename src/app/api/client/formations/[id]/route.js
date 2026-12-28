// src/app/api/client/formations/[id]/route.js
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
    const formation = await db.collection("formations").findOne({ _id: new ObjectId(id) });

    if (!formation) {
      return NextResponse.json({ error: "Formation introuvable." }, { status: 404 });
    }

    // Vérifier l'accès (gratuit ou acheté)
    if (!formation.isFree && !["SUPERADMIN", "MANAGER"].includes(session.user.role)) {
      const purchase = await db.collection("orders").findOne({
        userId: session.user.id,
        itemType: "formation",
        itemId: id,
        status: "SUCCESS",
      });
      if (!purchase) {
        return NextResponse.json({ error: "Achat requis." }, { status: 403 });
      }
    }

    const steps = await db.collection("steps")
      .find({ formationId: id })
      .sort({ order: 1 })
      .toArray();

    return NextResponse.json({
      formation: {
        _id: formation._id.toString(),
        title: formation.title,
        description: formation.description,
        isFree: formation.isFree,
        price: formation.price,
      },
      steps: steps.map((s) => ({
        _id: s._id.toString(),
        order: s.order,
        title: s.title,
        description: s.description,
        videoUrl: s.videoUrl,
      })),
    });
  } catch (error) {
    console.error("❌ Erreur GET client formation:", error);
    return NextResponse.json({ error: "Erreur serveur." }, { status: 500 });
  }
}