// src/components/OfflineBanner.jsx
"use client";

import { useEffect, useState } from "react";
import { getPendingSync } from "@/lib/offline";

export default function OfflineBanner() {
  const [isOffline, setIsOffline] = useState(false);
  const [pendingCount, setPendingCount] = useState(0);

  async function refreshPending() {
    try {
      const pending = await getPendingSync();
      setPendingCount(pending.length);
    } catch { /* ignore */ }
  }

  useEffect(() => {
    setIsOffline(!navigator.onLine);
    refreshPending();

    const onOnline = () => { setIsOffline(false); refreshPending(); };
    const onOffline = () => { setIsOffline(true); refreshPending(); };

    window.addEventListener("online", onOnline);
    window.addEventListener("offline", onOffline);

    // Rafraîchir toutes les 5 secondes pour voir si pendingSync change
    const interval = setInterval(refreshPending, 5000);

    return () => {
      window.removeEventListener("online", onOnline);
      window.removeEventListener("offline", onOffline);
      clearInterval(interval);
    };
  }, []);

  if (!isOffline && pendingCount === 0) return null;

  return (
    <div className={`sticky top-0 z-50 px-4 py-2 text-center text-sm font-medium ${
      isOffline ? "bg-yellow-500 text-slate-900" : "bg-blue-500 text-white"
    }`}>
      {isOffline ? (
        <>📴 Vous êtes hors-ligne. Les contenus téléchargés restent accessibles.
          {pendingCount > 0 && ` (${pendingCount} en attente de sync)`}
        </>
      ) : (
        <>🔄 Synchronisation en cours ({pendingCount} élément{pendingCount > 1 ? "s" : ""})...</>
      )}
    </div>
  );
}