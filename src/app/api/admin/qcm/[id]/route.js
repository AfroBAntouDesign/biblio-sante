// src/app/api/admin/qcm/[id]/route.js
import { auth } from "@/lib/auth";
import clientPromise from "@/lib/mongodb";
import { NextResponse } from "next/server";
import { ObjectId } from "mongodb";

// GET : détail d'un QCM + ses questions
export async function GET(req, { params }) {
  const session = await auth();
  if (!["SUPERADMIN", "MANAGER"].includes(session?.user?.role)) {
    return NextResponse.json({ error: "Accès refusé." }, { status: 403 });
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

    const questions = await db.collection("questions")
      .find({ qcmId: id })
      .sort({ order: 1 })
      .toArray();

    const formation = await db.collection("formations").findOne({ _id: new ObjectId(qcm.formationId) });

    return NextResponse.json({
      qcm: {
        ...qcm,
        _id: qcm._id.toString(),
        formationTitle: formation?.title || "—",
        createdAt: qcm.createdAt?.toISOString?.() || null,
      },
      questions: questions.map((q) => ({
        ...q,
        _id: q._id.toString(),
        createdAt: q.createdAt?.toISOString?.() || null,
      })),
    });
  } catch (error) {
    console.error("❌ Erreur GET qcm detail:", error);
    return NextResponse.json({ error: "Erreur serveur." }, { status: 500 });
  }
}

// PATCH : modifier un QCM
export async function PATCH(req, { params }) {
  const session = await auth();
  if (!["SUPERADMIN", "MANAGER"].includes(session?.user?.role)) {
    return NextResponse.json({ error: "Accès refusé." }, { status: 403 });
  }

  try {
    const { id } = await params;
    if (!ObjectId.isValid(id)) {
      return NextResponse.json({ error: "ID invalide." }, { status: 400 });
    }

    const body = await req.json();
    const update = { updatedAt: new Date() };
    ["title", "description", "formationId", "stepId", "passScore", "timeLimit"].forEach((k) => {
      if (body[k] !== undefined) update[k] = body[k];
    });

    const client = await clientPromise;
    const result = await client.db().collection("qcms").updateOne(
      { _id: new ObjectId(id) },
      { $set: update }
    );

    if (result.matchedCount === 0) {
      return NextResponse.json({ error: "QCM introuvable." }, { status: 404 });
    }

    return NextResponse.json({ success: true });
  } catch (error) {
    console.error("❌ Erreur PATCH qcm:", error);
    return NextResponse.json({ error: "Erreur serveur." }, { status: 500 });
  }
}

// DELETE : supprimer un QCM + ses questions
export async function DELETE(req, { params }) {
  const session = await auth();
  if (!["SUPERADMIN", "MANAGER"].includes(session?.user?.role)) {
    return NextResponse.json({ error: "Accès refusé." }, { status: 403 });
  }

  try {
    const { id } = await params;
    if (!ObjectId.isValid(id)) {
      return NextResponse.json({ error: "ID invalide." }, { status: 400 });
    }

    const client = await clientPromise;
    const db = client.db();
    await db.collection("questions").deleteMany({ qcmId: id });
    const result = await db.collection("qcms").deleteOne({ _id: new ObjectId(id) });

    if (result.deletedCount === 0) {
      return NextResponse.json({ error: "QCM introuvable." }, { status: 404 });
    }

    return NextResponse.json({ success: true });
  } catch (error) {
    console.error("❌ Erreur DELETE qcm:", error);
    return NextResponse.json({ error: "Erreur serveur." }, { status: 500 });
  }
}