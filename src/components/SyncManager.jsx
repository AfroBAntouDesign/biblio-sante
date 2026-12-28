// src/components/SyncManager.jsx
"use client";

import { useEffect } from "react";
import { syncPendingProgressions } from "@/lib/sync";
import { getPendingSync } from "@/lib/offline";

export default function SyncManager() {
  useEffect(() => {
    // Synchronisation au montage (si en ligne)
    if (navigator.onLine) {
      syncPendingProgressions();
    }

    // Synchronisation quand la connexion revient
    const onOnline = () => {
      console.log("🌐 Connexion rétablie — lancement sync");
      syncPendingProgressions();
    };

    window.addEventListener("online", onOnline);

    // Synchronisation périodique (toutes les 30s) si en ligne
    const interval = setInterval(() => {
      if (navigator.onLine) {
        syncPendingProgressions();
      }
    }, 30000);

    return () => {
      window.removeEventListener("online", onOnline);
      clearInterval(interval);
    };
  }, []);

  return null;
}