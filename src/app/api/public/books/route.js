// src/app/api/public/books/route.js
import clientPromise from "@/lib/mongodb";
import { NextResponse } from "next/server";

export async function GET(req) {
  try {
    const { searchParams } = new URL(req.url);
    const search = searchParams.get("search");
    const categoryId = searchParams.get("categoryId");
    const type = searchParams.get("type");
    const free = searchParams.get("free");

    const client = await clientPromise;
    const db = client.db();
    const query = { isPublished: true };
    if (search) {
      query.$or = [
        { title: { $regex: search, $options: "i" } },
        { author: { $regex: search, $options: "i" } },
      ];
    }
    if (categoryId) query.categoryId = categoryId;
    if (type) query.fileType = type;
    if (free === "true") query.isFree = true;

    const books = await db.collection("books").find(query).sort({ createdAt: -1 }).toArray();
    const categories = await db.collection("categories").find({}).toArray();
    const catMap = {};
    categories.forEach((c) => (catMap[c._id.toString()] = c.name));

    return NextResponse.json({
      books: books.map((b) => ({
        _id: b._id.toString(),
        title: b.title,
        author: b.author,
        description: b.description,
        categoryId: b.categoryId,
        categoryName: catMap[b.categoryId] || "—",
        fileType: b.fileType,
        price: b.price,
        isFree: b.isFree,
        coverUrl: b.coverUrl || null,
        createdAt: b.createdAt?.toISOString?.() || null,
      })),
    });
  } catch (error) {
    console.error("❌ Erreur public books:", error);
    return NextResponse.json({ error: "Erreur serveur." }, { status: 500 });
  }
}