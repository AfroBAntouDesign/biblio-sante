// src/app/api/admin/orders/route.js
import { auth } from "@/lib/auth";
import clientPromise from "@/lib/mongodb";
import { NextResponse } from "next/server";

export async function GET(req) {
  const session = await auth();
  if (session?.user?.role !== "SUPERADMIN") {
    return NextResponse.json({ error: "Accès refusé." }, { status: 403 });
  }

  try {
    const { searchParams } = new URL(req.url);
    const status = searchParams.get("status");
    const search = searchParams.get("search");

    const client = await clientPromise;
    const db = client.db();
    const query = {};
    if (status) query.status = status;

    const orders = await db.collection("orders").find(query).sort({ createdAt: -1 }).limit(200).toArray();

    // Enrichir avec email utilisateur
    const users = await db.collection("users").find({}).toArray();
    const uMap = {};
    users.forEach((u) => (uMap[u._id.toString()] = { name: u.name, email: u.email }));

    const enriched = orders
      .filter((o) => {
        if (!search) return true;
        const u = uMap[o.userId] || {};
        return (
          o.title?.toLowerCase().includes(search.toLowerCase()) ||
          u.email?.toLowerCase().includes(search.toLowerCase())
        );
      })
      .map((o) => ({
        ...o,
        _id: o._id.toString(),
        userName: uMap[o.userId]?.name || "—",
        userEmail: uMap[o.userId]?.email || "—",
        createdAt: o.createdAt?.toISOString?.() || null,
        paidAt: o.paidAt?.toISOString?.() || null,
      }));

    // Statistiques
    const allOrders = await db.collection("orders").find({}).toArray();
    const totalRevenue = allOrders.filter((o) => o.status === "SUCCESS").reduce((s, o) => s + o.amount, 0);
    const successCount = allOrders.filter((o) => o.status === "SUCCESS").length;

    return NextResponse.json({
      orders: enriched,
      stats: {
        totalRevenue,
        successCount,
        pendingCount: allOrders.filter((o) => o.status === "PENDING").length,
        failedCount: allOrders.filter((o) => o.status === "FAILED").length,
      },
    });
  } catch (error) {
    console.error("❌ Erreur GET orders:", error);
    return NextResponse.json({ error: "Erreur serveur." }, { status: 500 });
  }
}