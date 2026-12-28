// src/lib/offline.js
import Dexie from "dexie";

export const offlineDB = new Dexie("biblio-sante-offline");

offlineDB.version(2).stores({
  books: "id, title, author, fileType, downloadedAt, size",
  booksBlobs: "id", // stocke le Blob du PDF/audio
  formations: "id, title, downloadedAt",
  steps: "id, formationId, order",
  videosBlobs: "id", // stocke le Blob de la vidéo
  progressions: "id, userId, stepId, [userId+stepId]",
  pendingSync: "++id, type, payload, createdAt",
});

// ============================================================
// 📚 LIVRES
// ============================================================

export async function saveBookOffline(book) {
  await offlineDB.books.put({ ...book, downloadedAt: new Date() });
}

export async function getOfflineBooks() {
  return offlineDB.books.toArray();
}

export async function deleteBookOffline(id) {
  await offlineDB.transaction("rw", offlineDB.books, offlineDB.booksBlobs, async () => {
    await offlineDB.books.delete(id);
    await offlineDB.booksBlobs.delete(id);
  });
}

export async function getBookBlob(id) {
  return offlineDB.booksBlobs.get(id);
}

/**
 * Télécharge un livre complet (métadonnées + fichier binaire) dans IndexedDB.
 * Retourne la taille en bytes.
 */
export async function downloadBook(id, onProgress) {
  const res = await fetch(`/api/client/books/${id}/download`);
  if (!res.ok) throw new Error("Erreur téléchargement métadonnées");
  const { book } = await res.json();

  // Télécharger le fichier binaire
  const fileRes = await fetch(book.fileUrl);
  if (!fileRes.ok) throw new Error("Erreur téléchargement fichier");

  const contentLength = Number(fileRes.headers.get("content-length") || 0);
  const reader = fileRes.body.getReader();
  const chunks = [];
  let received = 0;

  while (true) {
    const { done, value } = await reader.read();
    if (done) break;
    chunks.push(value);
    received += value.length;
    if (onProgress && contentLength) {
      onProgress(Math.round((received / contentLength) * 100));
    }
  }

  const blob = new Blob(chunks, { type: fileRes.headers.get("content-type") || "application/octet-stream" });

  await offlineDB.transaction("rw", offlineDB.books, offlineDB.booksBlobs, async () => {
    await offlineDB.books.put({
      ...book,
      downloadedAt: new Date(),
      size: blob.size,
    });
    await offlineDB.booksBlobs.put({ id: book.id, blob });
  });

  return blob.size;
}

// ============================================================
// 🎓 FORMATIONS
// ============================================================

export async function saveFormationOffline(formation, steps) {
  await offlineDB.transaction("rw", offlineDB.formations, offlineDB.steps, async () => {
    await offlineDB.formations.put({ ...formation, downloadedAt: new Date() });
    await offlineDB.steps.where("formationId").equals(formation._id || formation.id).delete();
    for (const s of steps) {
      await offlineDB.steps.put({ ...s, formationId: formation._id || formation.id });
    }
  });
}

export async function getOfflineFormations() {
  return offlineDB.formations.toArray();
}

export async function getOfflineSteps(formationId) {
  return offlineDB.steps.where("formationId").equals(formationId).sortBy("order");
}

export async function deleteFormationOffline(id) {
  await offlineDB.transaction("rw", offlineDB.formations, offlineDB.steps, offlineDB.videosBlobs, async () => {
    await offlineDB.formations.delete(id);
    const steps = await offlineDB.steps.where("formationId").equals(id).toArray();
    for (const s of steps) {
      await offlineDB.videosBlobs.delete(s.id);
    }
    await offlineDB.steps.where("formationId").equals(id).delete();
  });
}

export async function getVideoBlob(stepId) {
  return offlineDB.videosBlobs.get(stepId);
}

/**
 * Télécharge une formation complète (métadonnées + toutes les vidéos).
 */
export async function downloadFormation(id, onProgress) {
  const res = await fetch(`/api/client/formations/${id}/download`);
  if (!res.ok) throw new Error("Erreur téléchargement métadonnées");
  const { formation, steps } = await res.json();

  const total = steps.length;
  let done = 0;

  // Sauvegarder les métadonnées
  await offlineDB.transaction("rw", offlineDB.formations, offlineDB.steps, async () => {
    await offlineDB.formations.put({ ...formation, downloadedAt: new Date() });
    await offlineDB.steps.where("formationId").equals(formation.id).delete();
    for (const s of steps) {
      await offlineDB.steps.put({ ...s, formationId: formation.id });
    }
  });

  // Télécharger chaque vidéo
  let totalSize = 0;
  for (const s of steps) {
    if (!s.videoUrl) { done++; continue; }
    try {
      const vRes = await fetch(s.videoUrl);
      if (!vRes.ok) throw new Error(`Erreur vidéo ${s.id}`);
      const blob = await vRes.blob();
      totalSize += blob.size;
      await offlineDB.videosBlobs.put({ id: s.id, blob });
    } catch (e) {
      console.error("Erreur téléchargement vidéo:", e);
    }
    done++;
    if (onProgress) onProgress(Math.round((done / total) * 100));
  }

  return totalSize;
}

// ============================================================
// 📈 PROGRESSION HORS-LIGNE
// ============================================================

export async function saveProgressionOffline(progression) {
  await offlineDB.progressions.put(progression);
  await offlineDB.pendingSync.add({
    type: "progression",
    payload: progression,
    createdAt: new Date(),
  });
}

export async function getPendingSync() {
  return offlineDB.pendingSync.toArray();
}

export async function clearPendingSync() {
  await offlineDB.pendingSync.clear();
}

// ============================================================
// 📊 STATISTIQUES
// ============================================================

export async function getOfflineStats() {
  const books = await offlineDB.books.count();
  const formations = await offlineDB.formations.count();

  let totalSize = 0;
  const bookBlobs = await offlineDB.booksBlobs.toArray();
  const videoBlobs = await offlineDB.videosBlobs.toArray();
  bookBlobs.forEach((b) => (totalSize += b.blob?.size || 0));
  videoBlobs.forEach((v) => (totalSize += v.blob?.size || 0));

  return { books, formations, totalSize };
}