// src/app/api/payments/webhook/route.js
import clientPromise from "@/lib/mongodb";
import { NextResponse } from "next/server";

export async function POST(req) {
  try {
    const body = await req.json();
    // Campay envoie { reference, external_reference, status, ... }
    const { external_reference, status, reference } = body;

    if (!external_reference) {
      return NextResponse.json({ error: "Référence manquante." }, { status: 400 });
    }

    const client = await clientPromise;
    const db = client.db();

    const order = await db.collection("orders").findOne({ _id: { $toObjectId: external_reference } });
    if (!order) {
      return NextResponse.json({ error: "Commande introuvable." }, { status: 404 });
    }

    const newStatus = status === "SUCCESSFUL" ? "SUCCESS" : "FAILED";
    await db.collection("orders").updateOne(
      { _id: order._id },
      {
        $set: {
          status: newStatus,
          transactionRef: reference || order.transactionRef,
          paidAt: newStatus === "SUCCESS" ? new Date() : null,
          updatedAt: new Date(),
        },
      }
    );

    return NextResponse.json({ ok: true });
  } catch (error) {
    console.error("❌ Erreur webhook:", error);
    return NextResponse.json({ error: "Erreur serveur." }, { status: 500 });
  }
}