// scripts/list-test-users.js
import "dotenv/config";
import { MongoClient } from "mongodb";
import bcrypt from "bcryptjs";

const uri = process.env.MONGODB_URI;
if (!uri) {
  console.error("❌ MONGODB_URI manquant dans .env");
  process.exit(1);
}

const client = new MongoClient(uri);

// Mots de passe connus de seed (à tester)
const KNOWN_PASSWORDS = ["password123", "Admin@1234"];

async function main() {
  await client.connect();
  const users = await client
    .db()
    .collection("users")
    .find({}, { projection: { password: 1, name: 1, email: 1, role: 1, createdAt: 1 } })
    .sort({ role: 1, email: 1 })
    .toArray();

  if (users.length === 0) {
    console.log("📭 Aucun utilisateur dans la base.");
    return;
  }

  console.log("\n═══════════════════════════════════════════════════════════════");
  console.log("🔐 IDENTIFIANTS DE CONNEXION — UTILISATEURS DE TEST");
  console.log("═══════════════════════════════════════════════════════════════\n");

  const credentials = [];

  for (const u of users) {
    let password = "❓ inconnu (mot de passe personnalisé)";
    for (const p of KNOWN_PASSWORDS) {
      if (await bcrypt.compare(p, u.password)) {
        password = p;
        break;
      }
    }
    credentials.push({
      Rôle: u.role,
      Nom: u.name || "—",
      Email: u.email,
      "Mot de passe": password,
    });
  }

  console.table(credentials);

  console.log("\n📋 Format copier-coller :\n");
  for (const c of credentials) {
    console.log(`${c.Rôle.padEnd(12)} | ${c.Email.padEnd(35)} | ${c["Mot de passe"]}`);
  }
  console.log("");
}

main()
  .catch((e) => {
    console.error("❌ Erreur:", e.message);
    process.exit(1);
  })
  .finally(() => client.close());