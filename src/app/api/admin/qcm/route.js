// src/app/api/admin/qcm/route.js
import { auth } from "@/lib/auth";
import clientPromise from "@/lib/mongodb";
import { NextResponse } from "next/server";
import { ObjectId } from "mongodb";

// GET : lister les QCM
export async function GET(req) {
  const session = await auth();
  if (!["SUPERADMIN", "MANAGER"].includes(session?.user?.role)) {
    return NextResponse.json({ error: "Accès refusé." }, { status: 403 });
  }

  try {
    const { searchParams } = new URL(req.url);
    const formationId = searchParams.get("formationId");
    const search = searchParams.get("search");

    const client = await clientPromise;
    const db = client.db();
    const query = {};
    if (formationId) query.formationId = formationId;
    if (search) query.title = { $regex: search, $options: "i" };

    const qcms = await db.collection("qcms").find(query).sort({ createdAt: -1 }).toArray();

    // Enrichir avec le titre de la formation
    const formations = await db.collection("formations").find({}).toArray();
    const fMap = {};
    formations.forEach((f) => (fMap[f._id.toString()] = f.title));

    const enriched = await Promise.all(
      qcms.map(async (q) => {
        const questionsCount = await db.collection("questions").countDocuments({ qcmId: q._id.toString() });
        return {
          ...q,
          _id: q._id.toString(),
          formationTitle: fMap[q.formationId] || "—",
          questionsCount,
          createdAt: q.createdAt?.toISOString?.() || null,
        };
      })
    );

    return NextResponse.json({ qcms: enriched });
  } catch (error) {
    console.error("❌ Erreur GET qcms:", error);
    return NextResponse.json({ error: "Erreur serveur." }, { status: 500 });
  }
}

// POST : créer un QCM
export async function POST(req) {
  const session = await auth();
  if (!["SUPERADMIN", "MANAGER"].includes(session?.user?.role)) {
    return NextResponse.json({ error: "Accès refusé." }, { status: 403 });
  }

  try {
    const { title, description, formationId, stepId, passScore, timeLimit } = await req.json();

    if (!title || !formationId) {
      return NextResponse.json({ error: "Titre et formation obligatoires." }, { status: 400 });
    }
    if (!ObjectId.isValid(formationId)) {
      return NextResponse.json({ error: "Formation invalide." }, { status: 400 });
    }

    const client = await clientPromise;
    const db = client.db();

    const formation = await db.collection("formations").findOne({ _id: new ObjectId(formationId) });
    if (!formation) {
      return NextResponse.json({ error: "Formation introuvable." }, { status: 404 });
    }

    const result = await db.collection("qcms").insertOne({
      title: title.trim(),
      description: description?.trim() || "",
      formationId,
      stepId: stepId || null,
      passScore: Number(passScore) || 70,
      timeLimit: Number(timeLimit) || 0, // 0 = illimité
      createdAt: new Date(),
      updatedAt: new Date(),
      createdBy: session.user.id,
    });

    return NextResponse.json({ id: result.insertedId.toString() }, { status: 201 });
  } catch (error) {
    console.error("❌ Erreur POST qcm:", error);
    return NextResponse.json({ error: "Erreur serveur." }, { status: 500 });
  }
}