// src/app/api/admin/qcm/[id]/questions/[qid]/route.js
import { auth } from "@/lib/auth";
import clientPromise from "@/lib/mongodb";
import { NextResponse } from "next/server";
import { ObjectId } from "mongodb";

// PATCH : modifier une question
export async function PATCH(req, { params }) {
  const session = await auth();
  if (!["SUPERADMIN", "MANAGER"].includes(session?.user?.role)) {
    return NextResponse.json({ error: "Accès refusé." }, { status: 403 });
  }

  try {
    const { qid } = await params;
    if (!ObjectId.isValid(qid)) {
      return NextResponse.json({ error: "ID invalide." }, { status: 400 });
    }

    const body = await req.json();
    const update = { updatedAt: new Date() };
    if (body.text !== undefined) update.text = body.text.trim();
    if (body.explanation !== undefined) update.explanation = body.explanation.trim();
    if (Array.isArray(body.options)) {
      update.options = body.options
        .filter((o) => o.text && o.text.trim())
        .map((o) => ({ text: o.text.trim(), isCorrect: Boolean(o.isCorrect) }));
    }

    const client = await clientPromise;
    const result = await client.db().collection("questions").updateOne(
      { _id: new ObjectId(qid) },
      { $set: update }
    );

    if (result.matchedCount === 0) {
      return NextResponse.json({ error: "Question introuvable." }, { status: 404 });
    }

    return NextResponse.json({ success: true });
  } catch (error) {
    console.error("❌ Erreur PATCH question:", error);
    return NextResponse.json({ error: "Erreur serveur." }, { status: 500 });
  }
}

// DELETE : supprimer une question
export async function DELETE(req, { params }) {
  const session = await auth();
  if (!["SUPERADMIN", "MANAGER"].includes(session?.user?.role)) {
    return NextResponse.json({ error: "Accès refusé." }, { status: 403 });
  }

  try {
    const { qid } = await params;
    if (!ObjectId.isValid(qid)) {
      return NextResponse.json({ error: "ID invalide." }, { status: 400 });
    }

    const client = await clientPromise;
    const result = await client.db().collection("questions").deleteOne({ _id: new ObjectId(qid) });

    if (result.deletedCount === 0) {
      return NextResponse.json({ error: "Question introuvable." }, { status: 404 });
    }

    return NextResponse.json({ success: true });
  } catch (error) {
    console.error("❌ Erreur DELETE question:", error);
    return NextResponse.json({ error: "Erreur serveur." }, { status: 500 });
  }
}