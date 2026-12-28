// src/app/api/register/route.js
import clientPromise from "@/lib/mongodb";
import bcrypt from "bcryptjs";
import { NextResponse } from "next/server";

export async function POST(req) {
  try {
    const { name, email, password } = await req.json();
    if (!name || !email || !password) {
      return NextResponse.json({ error: "Champs manquants." }, { status: 400 });
    }
    if (password.length < 6) {
      return NextResponse.json({ error: "Mot de passe trop court." }, { status: 400 });
    }

    const client = await clientPromise;
    const users = client.db().collection("users");

    const existing = await users.findOne({ email });
    if (existing) {
      return NextResponse.json({ error: "Email déjà utilisé." }, { status: 409 });
    }

    const hashed = await bcrypt.hash(password, 10);
    const result = await users.insertOne({
      name,
      email,
      password: hashed,
      role: "CLIENT",
      createdAt: new Date(),
      updatedAt: new Date(),
    });

    return NextResponse.json(
      { id: result.insertedId.toString(), email },
      { status: 201 }
    );
  } catch (error) {
    console.error("❌ Erreur register:", error);
    return NextResponse.json({ error: "Erreur serveur." }, { status: 500 });
  }
}