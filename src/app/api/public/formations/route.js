// src/app/api/public/formations/route.js
import clientPromise from "@/lib/mongodb";
import { NextResponse } from "next/server";

export async function GET(req) {
  try {
    const { searchParams } = new URL(req.url);
    const search = searchParams.get("search");
    const categoryId = searchParams.get("categoryId");

    const client = await clientPromise;
    const db = client.db();
    const query = { isPublished: true };
    if (search) query.title = { $regex: search, $options: "i" };
    if (categoryId) query.categoryId = categoryId;

    const formations = await db.collection("formations").find(query).sort({ createdAt: -1 }).toArray();
    const categories = await db.collection("categories").find({}).toArray();
    const catMap = {};
    categories.forEach((c) => (catMap[c._id.toString()] = c.name));

    const enriched = await Promise.all(
      formations.map(async (f) => {
        const stepsCount = await db.collection("steps").countDocuments({ formationId: f._id.toString() });
        return {
          _id: f._id.toString(),
          title: f.title,
          description: f.description,
          categoryId: f.categoryId,
          categoryName: catMap[f.categoryId] || "—",
          price: f.price,
          isFree: f.isFree,
          stepsCount,
          coverUrl: f.coverUrl || null,
          createdAt: f.createdAt?.toISOString?.() || null,
        };
      })
    );

    return NextResponse.json({ formations: enriched });
  } catch (error) {
    console.error("❌ Erreur public formations:", error);
    return NextResponse.json({ error: "Erreur serveur." }, { status: 500 });
  }
}