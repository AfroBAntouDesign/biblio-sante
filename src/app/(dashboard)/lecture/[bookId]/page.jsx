// src/app/(dashboard)/lecture/[bookId]/page.jsx
"use client";

import { use, useEffect, useState } from "react";
import Link from "next/link";
import PdfReader from "@/components/client/PdfReader";
import AudioPlayer from "@/components/client/AudioPlayer";
import DownloadButton from "@/components/client/DownloadButton";
import { getBookBlob } from "@/lib/offline";

export default function BookReaderPage({ params }) {
  const { bookId } = use(params);
  const [book, setBook] = useState(null);
  const [blobUrl, setBlobUrl] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    async function load() {
      setLoading(true);
      // Vérifier d'abord si le livre est en cache hors-ligne
      const cached = await getBookBlob(bookId);
      if (cached?.blob) {
        const url = URL.createObjectURL(cached.blob);
        setBlobUrl(url);
        // Charger aussi les métadonnées depuis l'API
        try {
          const res = await fetch(`/api/client/books/${bookId}/download`);
          if (res.ok) {
            const data = await res.json();
            setBook(data.book);
          }
        } catch { /* ignore */ }
        setLoading(false);
        return;
      }

      // Sinon, charger depuis l'API
      const res = await fetch(`/api/client/access/book/${bookId}`);
      const data = await res.json();
      if (!res.ok) {
        setError(data.error || "Accès refusé.");
        setLoading(false);
        return;
      }
      setBook(data.item);
      setLoading(false);
    }
    load();
    return () => {
      if (blobUrl) URL.revokeObjectURL(blobUrl);
    };
  }, [bookId]);

  if (loading) return <div className="flex h-40 items-center justify-center"><div className="h-8 w-8 animate-spin rounded-full border-4 border-blue-600 border-t-transparent" /></div>;
  if (error) return (
    <div className="rounded-xl border border-red-200 bg-red-50 p-6 text-center">
      <p className="text-red-700">{error}</p>
      <Link href="/livres" className="mt-3 inline-block text-sm text-blue-600 hover:underline">← Retour au catalogue</Link>
    </div>
  );
  if (!book) return null;

  const fileUrl = blobUrl || book.fileUrl;

  return (
    <div className="space-y-4">
      <Link href="/mes-achats" className="text-sm text-blue-600 hover:underline">← Mes achats</Link>
      <div className="flex flex-col gap-3 sm:flex-row sm:items-start sm:justify-between">
        <div>
          <h1 className="text-2xl font-bold text-slate-800">{book.title}</h1>
          <p className="text-sm text-slate-500">Par {book.author}</p>
        </div>
        {!blobUrl && <DownloadButton type="book" id={bookId} label="Télécharger hors-ligne" />}
      </div>
      {book.fileType === "audio" ? (
        <AudioPlayer url={fileUrl} title={book.title} />
      ) : (
        <PdfReader url={fileUrl} title={book.title} />
      )}
    </div>
  );
}