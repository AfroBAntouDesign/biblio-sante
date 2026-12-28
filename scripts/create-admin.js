// scripts/create-admin.js
import "dotenv/config";
import { MongoClient } from "mongodb";
import bcrypt from "bcryptjs";

const uri = process.env.MONGODB_URI;
if (!uri) {
  console.error("❌ MONGODB_URI manquant dans .env");
  process.exit(1);
}

const client = new MongoClient(uri);

async function main() {
  await client.connect();
  const db = client.db();
  const users = db.collection("users");

  const email = "admin@bibliosante.com";
  const password = "Admin@1234";

  const existing = await users.findOne({ email });
  if (existing) {
    console.log(`⚠️  ${email} existe déjà.`);
    return;
  }

  const hashed = await bcrypt.hash(password, 10);
  const result = await users.insertOne({
    name: "Super Admin",
    email,
    password: hashed,
    role: "SUPERADMIN",
    createdAt: new Date(),
    updatedAt: new Date(),
  });

  console.log("✅ SuperAdmin créé :");
  console.log("   ID       :", result.insertedId.toString());
  console.log("   Email    :", email);
  console.log("   Password :", password);
  console.log("   Role     : SUPERADMIN");
}

main()
  .catch((e) => {
    console.error("❌ Erreur:", e.message);
    process.exit(1);
  })
  .finally(() => client.close());