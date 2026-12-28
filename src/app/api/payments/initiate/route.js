// src/app/api/payments/initiate/route.js
import { auth } from "@/lib/auth";
import clientPromise from "@/lib/mongodb";
import { initiatePayment } from "@/lib/payments";
import { NextResponse } from "next/server";
import { ObjectId } from "mongodb";

export async function POST(req) {
  const session = await auth();
  if (!session?.user) {
    return NextResponse.json({ error: "Non connecté." }, { status: 401 });
  }

  try {
    const { itemType, itemId, phone, provider } = await req.json();

    if (!itemType || !itemId || !phone || !provider) {
      return NextResponse.json({ error: "Champs manquants." }, { status: 400 });
    }
    if (!["MTN_MOMO", "ORANGE_MONEY"].includes(provider)) {
      return NextResponse.json({ error: "Fournisseur invalide." }, { status: 400 });
    }

    const client = await clientPromise;
    const db = client.db();

    // Récupérer l'item et son prix
    let amount = 0;
    let title = "";
    if (itemType === "book") {
      const book = await db.collection("books").findOne({ _id: new ObjectId(itemId) });
      if (!book) return NextResponse.json({ error: "Livre introuvable." }, { status: 404 });
      if (book.isFree) return NextResponse.json({ error: "Ce livre est gratuit." }, { status: 400 });
      amount = book.price;
      title = book.title;
    } else if (itemType === "formation") {
      const f = await db.collection("formations").findOne({ _id: new ObjectId(itemId) });
      if (!f) return NextResponse.json({ error: "Formation introuvable." }, { status: 404 });
      if (f.isFree) return NextResponse.json({ error: "Cette formation est gratuite." }, { status: 400 });
      amount = f.price;
      title = f.title;
    } else {
      return NextResponse.json({ error: "Type d'item invalide." }, { status: 400 });
    }

    if (amount <= 0) {
      return NextResponse.json({ error: "Prix invalide." }, { status: 400 });
    }

    // Créer la commande en PENDING
    const orderDoc = {
      userId: session.user.id,
      itemType,
      itemId,
      title,
      amount,
      currency: "XAF",
      provider,
      phone,
      status: "PENDING",
      createdAt: new Date(),
      updatedAt: new Date(),
    };
    const orderResult = await db.collection("orders").insertOne(orderDoc);
    const orderId = orderResult.insertedId.toString();

    // Lancer le paiement
    const payment = await initiatePayment({
      amount,
      phone,
      provider,
      description: `BIBLIO SANTÉ - ${title}`,
      externalRef: orderId,
    });

    // Mettre à jour la commande
    await db.collection("orders").updateOne(
      { _id: orderResult.insertedId },
      {
        $set: {
          status: payment.status,
          transactionRef: payment.transactionRef,
          paidAt: payment.status === "SUCCESS" ? new Date() : null,
          updatedAt: new Date(),
        },
      }
    );

    return NextResponse.json({
      orderId,
      status: payment.status,
      simulated: payment.simulated,
      message: payment.simulated
        ? "Paiement simulé avec succès (mode développement)."
        : "Paiement initié. Confirmez sur votre téléphone.",
    });
  } catch (error) {
    console.error("❌ Erreur initiate payment:", error);
    return NextResponse.json({ error: "Erreur serveur." }, { status: 500 });
  }
}