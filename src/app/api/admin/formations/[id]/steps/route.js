// src/app/api/admin/formations/[id]/steps/route.js
import { auth } from "@/lib/auth";
import clientPromise from "@/lib/mongodb";
import { NextResponse } from "next/server";
import { ObjectId } from "mongodb";

// POST : ajouter une étape (avec vidéo obligatoire)
export async function POST(req, { params }) {
  const session = await auth();
  if (!["SUPERADMIN", "MANAGER"].includes(session?.user?.role)) {
    return NextResponse.json({ error: "Accès refusé." }, { status: 403 });
  }

  try {
    const { id } = await params;
    if (!ObjectId.isValid(id)) {
      return NextResponse.json({ error: "ID formation invalide." }, { status: 400 });
    }

    const body = await req.json();
    const { title, description, videoUrl, videoFilename, videoSize } = body;

    if (!title) {
      return NextResponse.json({ error: "Titre obligatoire." }, { status: 400 });
    }
    if (!videoUrl) {
      return NextResponse.json({ error: "Vidéo obligatoire pour une étape." }, { status: 400 });
    }

    const client = await clientPromise;
    const db = client.db();

    // Vérifier que la formation existe
    const formation = await db.collection("formations").findOne({ _id: new ObjectId(id) });
    if (!formation) {
      return NextResponse.json({ error: "Formation introuvable." }, { status: 404 });
    }

    // Déterminer l'ordre (dernier + 1)
    const lastStep = await db.collection("steps")
      .find({ formationId: id })
      .sort({ order: -1 })
      .limit(1)
      .toArray();
    const order = lastStep.length > 0 ? lastStep[0].order + 1 : 1;

    const result = await db.collection("steps").insertOne({
      formationId: id,
      order,
      title: title.trim(),
      description: description?.trim() || "",
      videoUrl,
      videoFilename: videoFilename || "",
      videoSize: Number(videoSize) || 0,
      createdAt: new Date(),
      updatedAt: new Date(),
    });

    return NextResponse.json({ id: result.insertedId.toString(), order }, { status: 201 });
  } catch (error) {
    console.error("❌ Erreur POST step:", error);
    return NextResponse.json({ error: "Erreur serveur." }, { status: 500 });
  }
}