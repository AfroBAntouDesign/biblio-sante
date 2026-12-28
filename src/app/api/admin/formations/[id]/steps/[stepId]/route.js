// src/app/api/admin/formations/[id]/steps/[stepId]/route.js
import { auth } from "@/lib/auth";
import clientPromise from "@/lib/mongodb";
import { NextResponse } from "next/server";
import { ObjectId } from "mongodb";

// PATCH : modifier une étape
export async function PATCH(req, { params }) {
  const session = await auth();
  if (!["SUPERADMIN", "MANAGER"].includes(session?.user?.role)) {
    return NextResponse.json({ error: "Accès refusé." }, { status: 403 });
  }

  try {
    const { stepId } = await params;
    if (!ObjectId.isValid(stepId)) {
      return NextResponse.json({ error: "ID invalide." }, { status: 400 });
    }

    const body = await req.json();
    const update = { updatedAt: new Date() };
    ["title", "description", "videoUrl", "videoDuration", "pdfUrl", "tpContent", "order"].forEach((k) => {
      if (body[k] !== undefined) update[k] = body[k];
    });

    const client = await clientPromise;
    const result = await client.db().collection("steps").updateOne(
      { _id: new ObjectId(stepId) },
      { $set: update }
    );

    if (result.matchedCount === 0) {
      return NextResponse.json({ error: "Étape introuvable." }, { status: 404 });
    }

    return NextResponse.json({ success: true });
  } catch (error) {
    console.error("❌ Erreur PATCH step:", error);
    return NextResponse.json({ error: "Erreur serveur." }, { status: 500 });
  }
}

// DELETE : supprimer une étape + sa vidéo
export async function DELETE(req, { params }) {
  const session = await auth();
  if (!["SUPERADMIN", "MANAGER"].includes(session?.user?.role)) {
    return NextResponse.json({ error: "Accès refusé." }, { status: 403 });
  }

  try {
    const { stepId } = await params;
    if (!ObjectId.isValid(stepId)) {
      return NextResponse.json({ error: "ID invalide." }, { status: 400 });
    }

    const client = await clientPromise;
    const db = client.db();
    const step = await db.collection("steps").findOne({ _id: new ObjectId(stepId) });

    if (!step) {
      return NextResponse.json({ error: "Étape introuvable." }, { status: 404 });
    }

    // Supprimer la vidéo physique
    if (step.videoUrl?.startsWith("/uploads/")) {
      const filepath = path.join(process.cwd(), "public", step.videoUrl);
      try { await unlink(filepath); } catch { /* ignore */ }
    }

    await db.collection("steps").deleteOne({ _id: new ObjectId(stepId) });
    return NextResponse.json({ success: true });
  } catch (error) {
    console.error("❌ Erreur DELETE step:", error);
    return NextResponse.json({ error: "Erreur serveur." }, { status: 500 });
  }
}

// PATCH : modifier une étape
export async function PATCH(req, { params }) {
  const session = await auth();
  if (!["SUPERADMIN", "MANAGER"].includes(session?.user?.role)) {
    return NextResponse.json({ error: "Accès refusé." }, { status: 403 });
  }

  try {
    const { stepId } = await params;
    if (!ObjectId.isValid(stepId)) {
      return NextResponse.json({ error: "ID invalide." }, { status: 400 });
    }

    const body = await req.json();
    const update = { updatedAt: new Date() };
    ["title", "description", "videoUrl", "videoFilename", "videoSize", "order"].forEach((k) => {
      if (body[k] !== undefined) update[k] = body[k];
    });

    const client = await clientPromise;
    const result = await client.db().collection("steps").updateOne(
      { _id: new ObjectId(stepId) },
      { $set: update }
    );

    if (result.matchedCount === 0) {
      return NextResponse.json({ error: "Étape introuvable." }, { status: 404 });
    }

    return NextResponse.json({ success: true });
  } catch (error) {
    console.error("❌ Erreur PATCH step:", error);
    return NextResponse.json({ error: "Erreur serveur." }, { status: 500 });
  }
}