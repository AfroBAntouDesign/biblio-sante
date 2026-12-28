// src/app/api/client/profile/route.js
import { auth } from "@/lib/auth";
import clientPromise from "@/lib/mongodb";
import bcrypt from "bcryptjs";
import { NextResponse } from "next/server";
import { ObjectId } from "mongodb";

// GET : infos du profil
export async function GET() {
  const session = await auth();
  if (!session?.user) {
    return NextResponse.json({ error: "Non connecté." }, { status: 401 });
  }

  try {
    const client = await clientPromise;
    const user = await client.db().collection("users").findOne(
      { _id: new ObjectId(session.user.id) },
      { projection: { password: 0 } }
    );
    if (!user) {
      return NextResponse.json({ error: "Utilisateur introuvable." }, { status: 404 });
    }
    return NextResponse.json({
      user: {
        id: user._id.toString(),
        name: user.name,
        email: user.email,
        role: user.role,
        image: user.image || null,
        createdAt: user.createdAt?.toISOString?.() || null,
      },
    });
  } catch (error) {
    console.error("❌ Erreur GET profile:", error);
    return NextResponse.json({ error: "Erreur serveur." }, { status: 500 });
  }
}

// PATCH : modifier le profil
export async function PATCH(req) {
  const session = await auth();
  if (!session?.user) {
    return NextResponse.json({ error: "Non connecté." }, { status: 401 });
  }

  try {
    const { name, email, currentPassword, newPassword } = await req.json();
    const client = await clientPromise;
    const users = client.db().collection("users");

    const user = await users.findOne({ _id: new ObjectId(session.user.id) });
    if (!user) {
      return NextResponse.json({ error: "Utilisateur introuvable." }, { status: 404 });
    }

    const update = { updatedAt: new Date() };
    if (name) update.name = name.trim();

    // Changement d'email : vérifier doublon
    if (email && email !== user.email) {
      const existing = await users.findOne({ email, _id: { $ne: user._id } });
      if (existing) {
        return NextResponse.json({ error: "Email déjà utilisé." }, { status: 409 });
      }
      update.email = email.trim();
    }

    // Changement de mot de passe
    if (newPassword) {
      if (!currentPassword) {
        return NextResponse.json({ error: "Mot de passe actuel requis." }, { status: 400 });
      }
      const valid = await bcrypt.compare(currentPassword, user.password);
      if (!valid) {
        return NextResponse.json({ error: "Mot de passe actuel incorrect." }, { status: 401 });
      }
      if (newPassword.length < 6) {
        return NextResponse.json({ error: "Nouveau mot de passe trop court." }, { status: 400 });
      }
      update.password = await bcrypt.hash(newPassword, 10);
    }

    await users.updateOne({ _id: user._id }, { $set: update });

    return NextResponse.json({ success: true });
  } catch (error) {
    console.error("❌ Erreur PATCH profile:", error);
    return NextResponse.json({ error: "Erreur serveur." }, { status: 500 });
  }
}