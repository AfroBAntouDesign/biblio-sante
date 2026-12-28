// src/components/client/DownloadButton.jsx
"use client";

import { useState } from "react";
import { downloadBook, downloadFormation } from "@/lib/offline";

export default function DownloadButton({ type, id, label = "Télécharger" }) {
  const [status, setStatus] = useState("idle"); // idle | downloading | done | error
  const [progress, setProgress] = useState(0);
  const [error, setError] = useState("");

  async function handleDownload() {
    setStatus("downloading");
    setProgress(0);
    setError("");
    try {
      if (type === "book") {
        await downloadBook(id, setProgress);
      } else {
        await downloadFormation(id, setProgress);
      }
      setStatus("done");
    } catch (e) {
      console.error("❌ Erreur téléchargement:", e);
      setError(e.message || "Erreur");
      setStatus("error");
    }
  }

  if (status === "done") {
    return (
      <div className="inline-flex items-center gap-2 rounded-lg bg-green-50 px-4 py-2 text-sm font-medium text-green-700">
        ✅ Téléchargé
      </div>
    );
  }

  if (status === "downloading") {
    return (
      <div className="inline-flex items-center gap-2 rounded-lg bg-blue-50 px-4 py-2 text-sm font-medium text-blue-700">
        <span>⏳</span> {progress}%
      </div>
    );
  }

  if (status === "error") {
    return (
      <div className="inline-flex items-center gap-2 rounded-lg bg-red-50 px-4 py-2 text-sm font-medium text-red-700">
        ❌ {error}
      </div>
    );
  }

  return (
    <button
      onClick={handleDownload}
      className="inline-flex items-center gap-2 rounded-lg bg-blue-600 px-4 py-2 text-sm font-medium text-white hover:bg-blue-700"
    >
      ⬇️ {label}
    </button>
  );
}