// src/app/api/public/categories/route.js
import clientPromise from "@/lib/mongodb";
import { NextResponse } from "next/server";

export async function GET() {
  try {
    const client = await clientPromise;
    const categories = await client.db().collection("categories").find({}).sort({ name: 1 }).toArray();
    return NextResponse.json({
      categories: categories.map((c) => ({ _id: c._id.toString(), name: c.name })),
    });
  } catch (error) {
    return NextResponse.json({ error: "Erreur serveur." }, { status: 500 });
  }
}