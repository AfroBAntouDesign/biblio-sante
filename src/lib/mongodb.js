// src/lib/mongodb.js
import { MongoClient } from "mongodb";

const uri = process.env.MONGODB_URI;

if (!uri) {
  throw new Error("MONGODB_URI manquant dans .env");
}

let client;
let clientPromise;

if (process.env.NODE_ENV === "development") {
  // En dev, stocker dans global pour éviter les reconnexions au hot-reload
  if (!global._mongoClientPromise) {
    client = new MongoClient(uri);
    global._mongoClientPromise = client.connect();
  }
  clientPromise = global._mongoClientPromise;
} else {
  // En production, une seule instance
  client = new MongoClient(uri);
  clientPromise = client.connect();
}

export default clientPromise;