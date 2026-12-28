// src/lib/sync.js
import { offlineDB, getPendingSync, clearPendingSync } from "./offline";

let isSyncing = false;

/**
 * Synchronise les progressions en attente vers le serveur.
 * Retourne le nombre d'éléments synchronisés.
 */
export async function syncPendingProgressions() {
  if (isSyncing) return 0;
  if (typeof navigator !== "undefined" && !navigator.onLine) return 0;

  isSyncing = true;
  try {
    const pending = await getPendingSync();
    const progressionItems = pending.filter((p) => p.type === "progression");

    if (progressionItems.length === 0) return 0;

    const items = progressionItems.map((p) => p.payload);

    const res = await fetch("/api/client/progress/sync", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ items }),
    });

    if (!res.ok) throw new Error("Erreur sync serveur");

    const data = await res.json();

    // Vider uniquement les progressions synchronisées
    const idsToDelete = progressionItems.map((p) => p.id);
    await offlineDB.pendingSync.bulkDelete(idsToDelete);

    console.log(`✅ ${data.synced} progression(s) synchronisée(s)`);
    return data.synced;
  } catch (error) {
    console.error("❌ Erreur sync:", error);
    return 0;
  } finally {
    isSyncing = false;
  }
}