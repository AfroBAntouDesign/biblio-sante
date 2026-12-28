// src/app/api/client/qcm/[id]/submit/route.js
import { auth } from "@/lib/auth";
import clientPromise from "@/lib/mongodb";
import { NextResponse } from "next/server";
import { ObjectId } from "mongodb";

export async function POST(req, { params }) {
  const session = await auth();
  if (!session?.user) {
    return NextResponse.json({ error: "Non connecté." }, { status: 401 });
  }

  try {
    const { id } = await params;
    if (!ObjectId.isValid(id)) {
      return NextResponse.json({ error: "ID invalide." }, { status: 400 });
    }

    const { answers } = await req.json(); // { [questionId]: optionId | optionId[] }
    if (!answers || typeof answers !== "object") {
      return NextResponse.json({ error: "Réponses invalides." }, { status: 400 });
    }

    const client = await clientPromise;
    const db = client.db();
    const qcm = await db.collection("qcms").findOne({ _id: new ObjectId(id) });
    if (!qcm) {
      return NextResponse.json({ error: "QCM introuvable." }, { status: 404 });
    }

    const questions = await db.collection("questions")
      .find({ qcmId: id })
      .sort({ order: 1 })
      .toArray();

    // Correction
    let correct = 0;
    const details = questions.map((q) => {
      const userAnswer = answers[q._id.toString()];
      const userIndices = Array.isArray(userAnswer)
        ? userAnswer
        : userAnswer != null
        ? [userAnswer]
        : [];

      const correctIndices = q.options
        .map((o, i) => (o.isCorrect ? i : -1))
        .filter((i) => i !== -1);

      const userIndicesNums = userIndices.map((a) => {
        // a = `${q._id}-${i}`
        const parts = String(a).split("-");
        return Number(parts[parts.length - 1]);
      });

      const isCorrect =
        correctIndices.length === userIndicesNums.length &&
        correctIndices.every((i) => userIndicesNums.includes(i));

      if (isCorrect) correct++;

      return {
        questionId: q._id.toString(),
        text: q.text,
        correctIndices,
        userIndices: userIndicesNums,
        isCorrect,
        explanation: q.explanation || "",
        options: q.options.map((o, i) => ({
          index: i,
          text: o.text,
          isCorrect: o.isCorrect,
        })),
      };
    });

    const score = Math.round((correct / questions.length) * 100);
    const passed = score >= qcm.passScore;

    // Enregistrer la tentative
    await db.collection("qcmAttempts").insertOne({
      userId: session.user.id,
      qcmId: id,
      formationId: qcm.formationId,
      stepId: qcm.stepId || null,
      score,
      passed,
      answers,
      createdAt: new Date(),
    });

    // Si réussi et QCM lié à une étape, marquer l'étape terminée
    if (passed && qcm.stepId && qcm.formationId) {
      await db.collection("progressions").updateOne(
        { userId: session.user.id, stepId: qcm.stepId },
        {
          $set: {
            userId: session.user.id,
            formationId: qcm.formationId,
            stepId: qcm.stepId,
            isCompleted: true,
            completedAt: new Date(),
            updatedAt: new Date(),
          },
        },
        { upsert: true }
      );
    }

    return NextResponse.json({
      score,
      passed,
      passScore: qcm.passScore,
      correct,
      total: questions.length,
      details,
    });
  } catch (error) {
    console.error("❌ Erreur submit qcm:", error);
    return NextResponse.json({ error: "Erreur serveur." }, { status: 500 });
  }
}