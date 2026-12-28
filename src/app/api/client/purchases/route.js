// src/app/api/client/purchases/route.js
import { auth } from "@/lib/auth";
import clientPromise from "@/lib/mongodb";
import { NextResponse } from "next/server";

export async function GET() {
  const session = await auth();
  if (!session?.user) {
    return NextResponse.json({ error: "Non connecté." }, { status: 401 });
  }

  try {
    const client = await clientPromise;
    const db = client.db();

    // Récupérer les commandes réussies de l'utilisateur
    const orders = await db.collection("orders")
      .find({ userId: session.user.id, status: "SUCCESS" })
      .sort({ paidAt: -1 })
      .toArray();

    // Enrichir avec les détails
    const enriched = await Promise.all(
      orders.map(async (o) => {
        let item = null;
        if (o.itemType === "book") {
          item = await db.collection("books").findOne({ _id: { $toObjectId: o.itemId } });
        } else if (o.itemType === "formation") {
          item = await db.collection("formations").findOne({ _id: { $toObjectId: o.itemId } });
        }
        return {
          _id: o._id.toString(),
          itemType: o.itemType,
          itemId: o.itemId,
          title: item?.title || o.title,
          fileType: item?.fileType || null,
          stepsCount: 0, // rempli plus bas pour formations
          paidAt: o.paidAt?.toISOString?.() || null,
          amount: o.amount,
        };
      })
    );

    // Compter les étapes des formations
    for (const e of enriched) {
      if (e.itemType === "formation") {
        e.stepsCount = await db.collection("steps").countDocuments({ formationId: e.itemId });
      }
    }

    return NextResponse.json({ purchases: enriched });
  } catch (error) {
    console.error("❌ Erreur purchases:", error);
    return NextResponse.json({ error: "Erreur serveur." }, { status: 500 });
  }
}