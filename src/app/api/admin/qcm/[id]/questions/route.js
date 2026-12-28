// src/app/api/admin/qcm/[id]/questions/route.js
import { auth } from "@/lib/auth";
import clientPromise from "@/lib/mongodb";
import { NextResponse } from "next/server";
import { ObjectId } from "mongodb";

// POST : ajouter une question
export async function POST(req, { params }) {
  const session = await auth();
  if (!["SUPERADMIN", "MANAGER"].includes(session?.user?.role)) {
    return NextResponse.json({ error: "Accès refusé." }, { status: 403 });
  }

  try {
    const { id } = await params;
    if (!ObjectId.isValid(id)) {
      return NextResponse.json({ error: "ID QCM invalide." }, { status: 400 });
    }

    const { text, explanation, options } = await req.json();

    if (!text) {
      return NextResponse.json({ error: "Texte de la question obligatoire." }, { status: 400 });
    }
    if (!Array.isArray(options) || options.length < 2) {
      return NextResponse.json({ error: "Au moins 2 options sont requises." }, { status: 400 });
    }
    const hasCorrect = options.some((o) => o.isCorrect);
    if (!hasCorrect) {
      return NextResponse.json({ error: "Au moins une bonne réponse est requise." }, { status: 400 });
    }

    const client = await clientPromise;
    const db = client.db();

    const qcm = await db.collection("qcms").findOne({ _id: new ObjectId(id) });
    if (!qcm) {
      return NextResponse.json({ error: "QCM introuvable." }, { status: 404 });
    }

    const lastQ = await db.collection("questions")
      .find({ qcmId: id })
      .sort({ order: -1 })
      .limit(1)
      .toArray();
    const order = lastQ.length > 0 ? lastQ[0].order + 1 : 1;

    const cleanedOptions = options
      .filter((o) => o.text && o.text.trim())
      .map((o) => ({ text: o.text.trim(), isCorrect: Boolean(o.isCorrect) }));

    const result = await db.collection("questions").insertOne({
      qcmId: id,
      order,
      text: text.trim(),
      explanation: explanation?.trim() || "",
      options: cleanedOptions,
      createdAt: new Date(),
      updatedAt: new Date(),
    });

    return NextResponse.json({ id: result.insertedId.toString(), order }, { status: 201 });
  } catch (error) {
    console.error("❌ Erreur POST question:", error);
    return NextResponse.json({ error: "Erreur serveur." }, { status: 500 });
  }
}