// src/app/api/client/qcm/by-step/[stepId]/route.js
import { auth } from "@/lib/auth";
import clientPromise from "@/lib/mongodb";
import { NextResponse } from "next/server";

export async function GET(req, { params }) {
  const session = await auth();
  if (!session?.user) {
    return NextResponse.json({ error: "Non connecté." }, { status: 401 });
  }

  try {
    const { stepId } = await params;
    const client = await clientPromise;
    const qcm = await client.db().collection("qcms").findOne({ stepId });

    return NextResponse.json({
      qcm: qcm ? { _id: qcm._id.toString() } : null,
    });
  } catch (error) {
    console.error("❌ Erreur GET qcm by-step:", error);
    return NextResponse.json({ error: "Erreur serveur." }, { status: 500 });
  }
}