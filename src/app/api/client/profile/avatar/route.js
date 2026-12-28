// src/app/api/client/profile/avatar/route.js
import { auth } from "@/lib/auth";
import clientPromise from "@/lib/mongodb";
import { NextResponse } from "next/server";
import { writeFile, mkdir, unlink } from "fs/promises";
import path from "path";
import { ObjectId } from "mongodb";

const ALLOWED_TYPES = {
  "image/jpeg": "jpg",
  "image/png": "png",
  "image/webp": "webp",
};
const MAX_SIZE = 2 * 1024 * 1024; // 2 MB

export async function POST(req) {
  const session = await auth();
  if (!session?.user) {
    return NextResponse.json({ error: "Non connecté." }, { status: 401 });
  }

  try {
    const formData = await req.formData();
    const file = formData.get("avatar");

    if (!file || typeof file === "string") {
      return NextResponse.json({ error: "Aucun fichier reçu." }, { status: 400 });
    }

    if (file.size > MAX_SIZE) {
      return NextResponse.json({ error: "Image trop lourde (max 2 MB)." }, { status: 400 });
    }

    const ext = ALLOWED_TYPES[file.type];
    if (!ext) {
      return NextResponse.json(
        { error: "Format non supporté (JPEG, PNG, WEBP)." },
        { status: 400 }
      );
    }

    const bytes = await file.arrayBuffer();
    const buffer = Buffer.from(bytes);
    const filename = `avatar-${session.user.id}-${Date.now()}.${ext}`;

    const uploadDir = path.join(process.cwd(), "public", "uploads", "avatars");
    await mkdir(uploadDir, { recursive: true });
    const filepath = path.join(uploadDir, filename);
    await writeFile(filepath, buffer);

    const imageUrl = `/uploads/avatars/${filename}`;

    const client = await clientPromise;
    const users = client.db().collection("users");

    // Supprimer l'ancien avatar
    const user = await users.findOne({ _id: new ObjectId(session.user.id) });
    if (user?.image?.startsWith("/uploads/avatars/")) {
      const oldPath = path.join(process.cwd(), "public", user.image);
      try { await unlink(oldPath); } catch { /* ignore */ }
    }

    await users.updateOne(
      { _id: new ObjectId(session.user.id) },
      { $set: { image: imageUrl, updatedAt: new Date() } }
    );

    return NextResponse.json({ image: imageUrl });
  } catch (error) {
    console.error("❌ Erreur upload avatar:", error);
    return NextResponse.json(
      { error: "Erreur serveur: " + error.message },
      { status: 500 }
    );
  }
}
