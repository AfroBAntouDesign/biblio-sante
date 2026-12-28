// src/app/api/client/progress/route.js
import { auth } from "@/lib/auth";
import clientPromise from "@/lib/mongodb";
import { NextResponse } from "next/server";

// GET : progression de l'utilisateur pour une formation
export async function GET(req) {
  const session = await auth();
  if (!session?.user) {
    return NextResponse.json({ error: "Non connecté." }, { status: 401 });
  }

  try {
    const { searchParams } = new URL(req.url);
    const formationId = searchParams.get("formationId");
    if (!formationId) {
      return NextResponse.json({ error: "formationId requis." }, { status: 400 });
    }

    const client = await clientPromise;
    const progress = await client.db().collection("progressions")
      .find({ userId: session.user.id, formationId })
      .sort({ stepOrder: 1 })
      .toArray();

    return NextResponse.json({
      progress: progress.map((p) => ({
        _id: p._id.toString(),
        stepId: p.stepId,
        stepOrder: p.stepOrder,
        isCompleted: p.isCompleted,
        completedAt: p.completedAt?.toISOString?.() || null,
      })),
    });
  } catch (error) {
    console.error("❌ Erreur GET progress:", error);
    return NextResponse.json({ error: "Erreur serveur." }, { status: 500 });
  }
}

// POST : marquer une étape comme terminée
export async function POST(req) {
  const session = await auth();
  if (!session?.user) {
    return NextResponse.json({ error: "Non connecté." }, { status: 401 });
  }

  try {
    const { formationId, stepId, stepOrder } = await req.json();
    if (!formationId || !stepId) {
      return NextResponse.json({ error: "Champs manquants." }, { status: 400 });
    }

    const client = await clientPromise;
    const db = client.db();

    await db.collection("progressions").updateOne(
      { userId: session.user.id, stepId },
      {
        $set: {
          userId: session.user.id,
          formationId,
          stepId,
          stepOrder: stepOrder || 0,
          isCompleted: true,
          completedAt: new Date(),
          updatedAt: new Date(),
        },
      },
      { upsert: true }
    );

    return NextResponse.json({ success: true });
  } catch (error) {
    console.error("❌ Erreur POST progress:", error);
    return NextResponse.json({ error: "Erreur serveur." }, { status: 500 });
  }
}