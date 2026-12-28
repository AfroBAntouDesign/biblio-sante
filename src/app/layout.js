// src/app/layout.jsx
import Providers from "@/components/Providers";
import ServiceWorkerRegister from "@/components/ServiceWorkerRegister";
import OfflineBanner from "@/components/OfflineBanner";
import SyncManager from "@/components/SyncManager";
import "./globals.css";

export const metadata = {
  title: "BIBLIO SANTÉ",
  description: "La connaissance médicale à portée de main",
};

export default function RootLayout({ children }) {
  return (
    <html lang="fr">
      <body className="antialiased">
        <Providers>
          <OfflineBanner />
          <SyncManager />
          <ServiceWorkerRegister />
          {children}
        </Providers>
      </body>
    </html>
  );
}