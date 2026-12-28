// src/app/api/client/progress/sync/route.js
import { auth } from "@/lib/auth";
import clientPromise from "@/lib/mongodb";
import { NextResponse } from "next/server";

export async function POST(req) {
  const session = await auth();
  if (!session?.user) {
    return NextResponse.json({ error: "Non connecté." }, { status: 401 });
  }

  try {
    const { items } = await req.json();
    if (!Array.isArray(items) || items.length === 0) {
      return NextResponse.json({ synced: 0 });
    }

    const client = await clientPromise;
    const db = client.db();
    const progressions = db.collection("progressions");

    let synced = 0;
    for (const item of items) {
      if (!item.formationId || !item.stepId) continue;

      await progressions.updateOne(
        { userId: session.user.id, stepId: item.stepId },
        {
          $set: {
            userId: session.user.id,
            formationId: item.formationId,
            stepId: item.stepId,
            stepOrder: item.stepOrder || 0,
            isCompleted: true,
            completedAt: item.completedAt ? new Date(item.completedAt) : new Date(),
            updatedAt: new Date(),
          },
        },
        { upsert: true }
      );
      synced++;
    }

    return NextResponse.json({ synced });
  } catch (error) {
    console.error("❌ Erreur sync progress:", error);
    return NextResponse.json({ error: "Erreur serveur." }, { status: 500 });
  }
}