// src/app/api/admin/categories/route.js
import { auth } from "@/lib/auth";
import clientPromise from "@/lib/mongodb";
import { NextResponse } from "next/server";

// GET : lister toutes les catégories
export async function GET(req) {
  const session = await auth();
  if (session?.user?.role !== "SUPERADMIN") {
    return NextResponse.json({ error: "Accès refusé." }, { status: 403 });
  }

  try {
    const { searchParams } = new URL(req.url);
    const search = searchParams.get("search");

    const client = await clientPromise;
    const query = {};
    if (search) {
      query.name = { $regex: search, $options: "i" };
    }

    const categories = await client
      .db()
      .collection("categories")
      .find(query)
      .sort({ name: 1 })
      .toArray();

    return NextResponse.json({
      categories: categories.map((c) => ({
        ...c,
        _id: c._id.toString(),
        createdAt: c.createdAt?.toISOString?.() || null,
      })),
    });
  } catch (error) {
    console.error("❌ Erreur GET categories:", error);
    return NextResponse.json({ error: "Erreur serveur." }, { status: 500 });
  }
}

// POST : créer une catégorie
export async function POST(req) {
  const session = await auth();
  if (session?.user?.role !== "SUPERADMIN") {
    return NextResponse.json({ error: "Accès refusé." }, { status: 403 });
  }

  try {
    const { name, description } = await req.json();

    if (!name || name.trim().length < 2) {
      return NextResponse.json({ error: "Nom invalide (min. 2 caractères)." }, { status: 400 });
    }

    const client = await clientPromise;
    const categories = client.db().collection("categories");

    // Vérifier doublon (insensible à la casse)
    const existing = await categories.findOne({
      name: { $regex: `^${name.trim()}$`, $options: "i" },
    });
    if (existing) {
      return NextResponse.json({ error: "Cette catégorie existe déjà." }, { status: 409 });
    }

    const result = await categories.insertOne({
      name: name.trim(),
      description: description?.trim() || "",
      createdAt: new Date(),
      updatedAt: new Date(),
    });

    return NextResponse.json(
      { id: result.insertedId.toString(), name: name.trim() },
      { status: 201 }
    );
  } catch (error) {
    console.error("❌ Erreur POST category:", error);
    return NextResponse.json({ error: "Erreur serveur." }, { status: 500 });
  }
}