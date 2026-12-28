// src/app/api/admin/formations/[id]/route.js
import { auth } from "@/lib/auth";
import clientPromise from "@/lib/mongodb";
import { NextResponse } from "next/server";
import { ObjectId } from "mongodb";

// GET : détail d'une formation + ses étapes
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
    const formation = await db.collection("formations").findOne({ _id: new ObjectId(id) });

    if (!formation) {
      return NextResponse.json({ error: "Formation introuvable." }, { status: 404 });
    }

    // MANAGER ne peut voir que ses propres formations
    if (session.user.role === "MANAGER" && formation.createdBy !== session.user.id) {
      return NextResponse.json({ error: "Accès refusé." }, { status: 403 });
    }

    const steps = await db.collection("steps")
      .find({ formationId: id })
      .sort({ order: 1 })
      .toArray();

    const category = await db.collection("categories").findOne({ _id: new ObjectId(formation.categoryId) });

    return NextResponse.json({
      formation: {
        ...formation,
        _id: formation._id.toString(),
        categoryName: category?.name || "—",
        createdAt: formation.createdAt?.toISOString?.() || null,
      },
      steps: steps.map((s) => ({
        ...s,
        _id: s._id.toString(),
        createdAt: s.createdAt?.toISOString?.() || null,
      })),
    });
  } catch (error) {
    console.error("❌ Erreur GET formation detail:", error);
    return NextResponse.json({ error: "Erreur serveur." }, { status: 500 });
  }
}

// PATCH : modifier une formation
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
    ["title", "description", "categoryId", "coverUrl", "price", "isFree", "isPublished", "unlockMode"].forEach((k) => {
      if (body[k] !== undefined) update[k] = body[k];
    });

    const client = await clientPromise;
    const result = await client.db().collection("formations").updateOne(
      { _id: new ObjectId(id) },
      { $set: update }
    );

    if (result.matchedCount === 0) {
      return NextResponse.json({ error: "Formation introuvable." }, { status: 404 });
    }

    return NextResponse.json({ success: true });
  } catch (error) {
    console.error("❌ Erreur PATCH formation:", error);
    return NextResponse.json({ error: "Erreur serveur." }, { status: 500 });
  }
}

// DELETE : supprimer une formation + ses étapes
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

    // Supprimer les étapes associées
    await db.collection("steps").deleteMany({ formationId: id });
    const result = await db.collection("formations").deleteOne({ _id: new ObjectId(id) });

    if (result.deletedCount === 0) {
      return NextResponse.json({ error: "Formation introuvable." }, { status: 404 });
    }

    return NextResponse.json({ success: true });
  } catch (error) {
    console.error("❌ Erreur DELETE formation:", error);
    return NextResponse.json({ error: "Erreur serveur." }, { status: 500 });
  }
}