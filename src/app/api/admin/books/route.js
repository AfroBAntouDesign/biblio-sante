// src/app/api/admin/books/route.js
import { auth } from "@/lib/auth";
import clientPromise from "@/lib/mongodb";
import { NextResponse } from "next/server";
import { ObjectId } from "mongodb";

// GET : lister les livres
export async function GET(req) {
  const session = await auth();
  if (session?.user?.role !== "SUPERADMIN" && session?.user?.role !== "MANAGER") {
    return NextResponse.json({ error: "Accès refusé." }, { status: 403 });
  }

  try {
    const { searchParams } = new URL(req.url);
    const search = searchParams.get("search");
    const categoryId = searchParams.get("categoryId");
    const type = searchParams.get("type"); // pdf | audio

    const client = await clientPromise;
    const query = {};
    if (search) {
      query.$or = [
        { title: { $regex: search, $options: "i" } },
        { author: { $regex: search, $options: "i" } },
      ];
    }
    if (categoryId) query.categoryId = categoryId;
    if (type) query.type = type;

    const books = await client
      .db()
      .collection("books")
      .find(query)
      .sort({ createdAt: -1 })
      .toArray();

    // Enrichir avec le nom de catégorie
    const categories = await client.db().collection("categories").find({}).toArray();
    const catMap = {};
    categories.forEach((c) => (catMap[c._id.toString()] = c.name));

    return NextResponse.json({
      books: books.map((b) => ({
        ...b,
        _id: b._id.toString(),
        categoryName: catMap[b.categoryId] || "—",
        createdAt: b.createdAt?.toISOString?.() || null,
      })),
    });
  } catch (error) {
    console.error("❌ Erreur GET books:", error);
    return NextResponse.json({ error: "Erreur serveur." }, { status: 500 });
  }
}

// POST : créer un livre
export async function POST(req) {
  const session = await auth();
  if (session?.user?.role !== "SUPERADMIN" && session?.user?.role !== "MANAGER") {
    return NextResponse.json({ error: "Accès refusé." }, { status: 403 });
  }

  try {
    const body = await req.json();
    const { title, author, description, categoryId, fileUrl, fileType, price, isFree, isPublished } = body;

    if (!title || !author || !categoryId || !fileUrl || !fileType) {
      return NextResponse.json({ error: "Champs obligatoires manquants." }, { status: 400 });
    }

    const client = await clientPromise;
    const db = client.db();

    // Vérifier que la catégorie existe
    if (!ObjectId.isValid(categoryId)) {
      return NextResponse.json({ error: "Catégorie invalide." }, { status: 400 });
    }
    const cat = await db.collection("categories").findOne({ _id: new ObjectId(categoryId) });
    if (!cat) {
      return NextResponse.json({ error: "Catégorie introuvable." }, { status: 404 });
    }

    const result = await db.collection("books").insertOne({
      title: title.trim(),
      author: author.trim(),
      description: description?.trim() || "",
      categoryId,
      fileUrl,
      fileType, // "pdf" | "audio"
      price: Number(price) || 0,
      isFree: Boolean(isFree),
      isPublished: Boolean(isPublished),
      createdAt: new Date(),
      updatedAt: new Date(),
      createdBy: session.user.id,
    });

    return NextResponse.json({ id: result.insertedId.toString() }, { status: 201 });
  } catch (error) {
    console.error("❌ Erreur POST book:", error);
    return NextResponse.json({ error: "Erreur serveur." }, { status: 500 });
  }
}