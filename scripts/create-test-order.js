// scripts/create-test-order.js
import "dotenv/config";
import { MongoClient } from "mongodb";

const client = new MongoClient(process.env.MONGODB_URI);

async function main() {
  await client.connect();
  const db = client.db();

  // Récupérer un livre existant
  const book = await db.collection("books").findOne({});
  if (!book) {
    console.error("❌ Aucun livre. Créez-en un d'abord.");
    return;
  }

  // Récupérer un utilisateur
  const user = await db.collection("users").findOne({ role: "CLIENT" }) 
            || await db.collection("users").findOne({});

  const result = await db.collection("orders").insertOne({
    userId: user._id.toString(),
    itemType: "book",
    itemId: book._id.toString(),
    title: book.title,
    amount: book.price || 5000,
    currency: "XAF",
    provider: "MTN_MOMO",
    phone: "237600000000",
    status: "PENDING",
    transactionRef: null,
    paidAt: null,
    createdAt: new Date(),
    updatedAt: new Date(),
  });

  console.log("✅ Commande créée :", result.insertedId.toString());
}

main().finally(() => client.close());