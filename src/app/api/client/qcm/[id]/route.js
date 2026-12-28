// src/app/api/client/qcm/[id]/route.js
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
    const qcm = await db.collection("qcms").findOne({ _id: new ObjectId(id) });
    if (!qcm) {
      return NextResponse.json({ error: "QCM introuvable." }, { status: 404 });
    }

    // Vérifier l'accès à la formation
    if (!["SUPERADMIN", "MANAGER"].includes(session.user.role)) {
      const formation = await db.collection("formations").findOne({
        _id: new ObjectId(qcm.formationId),
      });
      if (!formation?.isFree) {
        const purchase = await db.collection("orders").findOne({
          userId: session.user.id,
          itemType: "formation",
          itemId: qcm.formationId,
          status: "SUCCESS",
        });
        if (!purchase) {
          return NextResponse.json({ error: "Achat requis." }, { status: 403 });
        }
      }
    }

    const questions = await db.collection("questions")
      .find({ qcmId: id })
      .sort({ order: 1 })
      .toArray();

    // ⚠️ Ne PAS exposer les réponses correctes
    return NextResponse.json({
      qcm: {
        _id: qcm._id.toString(),
        title: qcm.title,
        description: qcm.description,
        formationId: qcm.formationId,
        stepId: qcm.stepId || null,
        passScore: qcm.passScore,
        timeLimit: qcm.timeLimit,
      },
      questions: questions.map((q) => ({
        _id: q._id.toString(),
        order: q.order,
        text: q.text,
        options: q.options.map((o, i) => ({
          id: `${q._id}-${i}`,
          text: o.text,
        })),
      })),
    });
  } catch (error) {
    console.error("❌ Erreur GET qcm client:", error);
    return NextResponse.json({ error: "Erreur serveur." }, { status: 500 });
  }
}