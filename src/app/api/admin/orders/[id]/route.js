// src/app/api/admin/orders/[id]/route.js
import { auth } from "@/lib/auth";
import clientPromise from "@/lib/mongodb";
import { NextResponse } from "next/server";
import { ObjectId } from "mongodb";

// PATCH : changer le statut manuellement (valider / rembourser)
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

    const { status } = await req.json();
    if (!["SUCCESS", "FAILED", "REFUNDED"].includes(status)) {
      return NextResponse.json({ error: "Statut invalide." }, { status: 400 });
    }

    const client = await clientPromise;
    const update = { status, updatedAt: new Date() };
    if (status === "SUCCESS") update.paidAt = new Date();

    const result = await client.db().collection("orders").updateOne(
      { _id: new ObjectId(id) },
      { $set: update }
    );

    if (result.matchedCount === 0) {
      return NextResponse.json({ error: "Commande introuvable." }, { status: 404 });
    }

    return NextResponse.json({ success: true });
  } catch (error) {
    console.error("❌ Erreur PATCH order:", error);
    return NextResponse.json({ error: "Erreur serveur." }, { status: 500 });
  }
}