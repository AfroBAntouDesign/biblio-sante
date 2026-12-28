// src/app/api/admin/formations/route.js
import { auth } from "@/lib/auth";
import clientPromise from "@/lib/mongodb";
import { NextResponse } from "next/server";
import { ObjectId } from "mongodb";

// GET : lister les formations
export async function GET(req) {
  const session = await auth();
  if (!["SUPERADMIN", "MANAGER"].includes(session?.user?.role)) {
    return NextResponse.json({ error: "Accès refusé." }, { status: 403 });
  }

  try {
    const { searchParams } = new URL(req.url);
    const search = searchParams.get("search");
    const categoryId = searchParams.get("categoryId");

    const client = await clientPromise;
    const db = client.db();
    const query = {};
    if (search) {
      query.title = { $regex: search, $options: "i" };
    }
    if (categoryId) query.categoryId = categoryId;

    // MANAGER ne voit que ses formations
    if (session.user.role === "MANAGER") {
      query.createdBy = session.user.id;
    }

    const formations = await db.collection("formations").find(query).sort({ createdAt: -1 }).toArray();
    const categories = await db.collection("categories").find({}).toArray();
    const catMap = {};
    categories.forEach((c) => (catMap[c._id.toString()] = c.name));

    // Compter les étapes par formation
    const enriched = await Promise.all(
      formations.map(async (f) => {
        const stepsCount = await db.collection("steps").countDocuments({ formationId: f._id.toString() });
        return {
          ...f,
          _id: f._id.toString(),
          categoryName: catMap[f.categoryId] || "—",
          stepsCount,
          createdAt: f.createdAt?.toISOString?.() || null,
        };
      })
    );

    return NextResponse.json({ formations: enriched });
  } catch (error) {
    console.error("❌ Erreur GET formations:", error);
    return NextResponse.json({ error: "Erreur serveur." }, { status: 500 });
  }
}

// POST : créer une formation
export async function POST(req) {
  const session = await auth();
  if (!["SUPERADMIN", "MANAGER"].includes(session?.user?.role)) {
    return NextResponse.json({ error: "Accès refusé." }, { status: 403 });
  }

  try {
    const { title, description, categoryId, coverUrl, price, isFree, isPublished, unlockMode } = await req.json();

    if (!title || !categoryId) {
      return NextResponse.json({ error: "Titre et catégorie obligatoires." }, { status: 400 });
    }

    const client = await clientPromise;
    const db = client.db();

    if (!ObjectId.isValid(categoryId)) {
      return NextResponse.json({ error: "Catégorie invalide." }, { status: 400 });
    }

    const result = await db.collection("formations").insertOne({
      title: title.trim(),
      description: description?.trim() || "",
      categoryId,
      coverUrl: coverUrl || "",
      price: Number(price) || 0,
      isFree: Boolean(isFree),
      isPublished: Boolean(isPublished),
      unlockMode: ["AUTO", "QCM", "FREE"].includes(unlockMode) ? unlockMode : "AUTO",
      createdAt: new Date(),
      updatedAt: new Date(),
      createdBy: session.user.id,
    });

    return NextResponse.json({ id: result.insertedId.toString() }, { status: 201 });
  } catch (error) {
    console.error("❌ Erreur POST formation:", error);
    return NextResponse.json({ error: "Erreur serveur." }, { status: 500 });
  }
}