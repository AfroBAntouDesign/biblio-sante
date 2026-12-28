// src/app/api/admin/stats/route.js
import { auth } from "@/lib/auth";
import clientPromise from "@/lib/mongodb";
import { NextResponse } from "next/server";

export async function GET() {
  const session = await auth();
  if (session?.user?.role !== "SUPERADMIN") {
    return NextResponse.json({ error: "Accès refusé." }, { status: 403 });
  }

  try {
    const client = await clientPromise;
    const db = client.db();

    // Compteurs
    const users = await db.collection("users").countDocuments();
    const books = await db.collection("books").countDocuments();
    const formations = await db.collection("formations").countDocuments();
    const categories = await db.collection("categories").countDocuments();

    // 💰 Revenus réels (commandes réussies)
    const paidOrders = await db
      .collection("orders")
      .find({ status: "SUCCESS" })
      .toArray();
    const revenue = paidOrders.reduce((sum, o) => sum + (o.amount || 0), 0);

    // Statistiques commandes
    const ordersStats = {
      total: await db.collection("orders").countDocuments(),
      pending: await db.collection("orders").countDocuments({ status: "PENDING" }),
      success: await db.collection("orders").countDocuments({ status: "SUCCESS" }),
      failed: await db.collection("orders").countDocuments({ status: "FAILED" }),
    };

    // Derniers inscrits
    const recentUsers = await db
      .collection("users")
      .find({}, { projection: { password: 0 } })
      .sort({ createdAt: -1 })
      .limit(5)
      .toArray();

    return NextResponse.json({
      stats: {
        users,
        books,
        formations,
        categories,
        revenue,
        orders: ordersStats,
      },
      recentUsers: recentUsers.map((u) => ({
        ...u,
        _id: u._id.toString(),
        createdAt: u.createdAt?.toISOString?.() || null,
      })),
    });
  } catch (error) {
    console.error("❌ Erreur stats:", error);
    return NextResponse.json({ error: "Erreur serveur." }, { status: 500 });
  }
}