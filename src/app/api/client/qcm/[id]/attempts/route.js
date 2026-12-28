// src/app/api/client/qcm/[id]/attempts/route.js
import { auth } from "@/lib/auth";
import clientPromise from "@/lib/mongodb";
import { NextResponse } from "next/server";

export async function GET(req, { params }) {
  const session = await auth();
  if (!session?.user) {
    return NextResponse.json({ error: "Non connecté." }, { status: 401 });
  }

  try {
    const { id } = await params;
    const client = await clientPromise;
    const attempts = await client.db().collection("qcmAttempts")
      .find({ userId: session.user.id, qcmId: id })
      .sort({ createdAt: -1 })
      .limit(10)
      .toArray();

    return NextResponse.json({
      attempts: attempts.map((a) => ({
        _id: a._id.toString(),
        score: a.score,
        passed: a.passed,
        createdAt: a.createdAt?.toISOString?.() || null,
      })),
    });
  } catch (error) {
    return NextResponse.json({ error: "Erreur serveur." }, { status: 500 });
  }
}