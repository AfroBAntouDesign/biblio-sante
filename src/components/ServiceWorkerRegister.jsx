// src/components/ServiceWorkerRegister.jsx
"use client";

import { useEffect } from "react";

export default function ServiceWorkerRegister() {
  useEffect(() => {
    if (typeof window === "undefined") return;
    if (!("serviceWorker" in navigator)) return;

    navigator.serviceWorker
      .register("/sw.js")
      .then((reg) => console.log("✅ Service Worker enregistré:", reg.scope))
      .catch((err) => console.error("❌ Erreur SW:", err));
  }, []);

  return null;
}
