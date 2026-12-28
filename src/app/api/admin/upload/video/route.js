// src/app/api/admin/upload/video/route.js
import { auth } from "@/lib/auth";
import { NextResponse } from "next/server";
import { writeFile, mkdir } from "fs/promises";
import path from "path";

const ALLOWED_VIDEO_TYPES = {
  "video/mp4": "mp4",
  "video/webm": "webm",
  "video/ogg": "ogv",
  "video/quicktime": "mov",
};

const MAX_SIZE = 500 * 1024 * 1024; // 500 MB (vidéos plus lourdes)

export async function POST(req) {
  const session = await auth();
  if (!["SUPERADMIN", "MANAGER"].includes(session?.user?.role)) {
    return NextResponse.json({ error: "Accès refusé." }, { status: 403 });
  }

  try {
    const formData = await req.formData();
    const file = formData.get("file");

    if (!file || typeof file === "string") {
      return NextResponse.json({ error: "Aucun fichier." }, { status: 400 });
    }

    if (file.size > MAX_SIZE) {
      return NextResponse.json({ error: "Vidéo trop volumineuse (max 500 MB)." }, { status: 400 });
    }

    const ext = ALLOWED_VIDEO_TYPES[file.type];
    if (!ext) {
      return NextResponse.json(
        { error: "Format vidéo non supporté. Utilisez MP4, WEBM, OGV ou MOV." },
        { status: 400 }
      );
    }

    const bytes = await file.arrayBuffer();
    const buffer = Buffer.from(bytes);

    const safeName = file.name
      .replace(/\.[^/.]+$/, "")
      .replace(/[^a-zA-Z0-9-_]/g, "_")
      .slice(0, 50);
    const filename = `${Date.now()}-${safeName}.${ext}`;

    const uploadDir = path.join(process.cwd(), "public", "uploads", "videos");
    await mkdir(uploadDir, { recursive: true });
    const filepath = path.join(uploadDir, filename);
    await writeFile(filepath, buffer);

    return NextResponse.json({
      url: `/uploads/videos/${filename}`,
      filename,
      size: file.size,
      type: file.type,
    });
  } catch (error) {
    console.error("❌ Erreur upload vidéo:", error);
    return NextResponse.json({ error: "Erreur lors de l'upload." }, { status: 500 });
  }
}