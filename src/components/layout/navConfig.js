// src/components/layout/navConfig.js
export const NAV_LINKS = [
  { href: "/dashboard", label: "Tableau de bord", icon: "home", roles: ["CLIENT", "MANAGER", "SUPERADMIN"] },
  { href: "/admin/categories", label: "Catégories", icon: "book", roles: ["SUPERADMIN"] },
  { href: "/livres", label: "Bibliothèque", icon: "book", roles: ["CLIENT", "MANAGER", "SUPERADMIN"] },
  { href: "/formations", label: "Formations", icon: "video", roles: ["CLIENT", "MANAGER", "SUPERADMIN"] },
  { href: "/telechargements", label: "Téléchargements", icon: "download", roles: ["CLIENT", "MANAGER", "SUPERADMIN"] },
  { href: "/profil", label: "Mon profil", icon: "user", roles: ["CLIENT", "MANAGER", "SUPERADMIN"] },
  { href: "/manager", label: "Espace Manager", icon: "briefcase", roles: ["MANAGER", "SUPERADMIN"] },
  { href: "/admin", label: "Administration", icon: "shield", roles: ["SUPERADMIN"] },
  { href: "/admin/utilisateurs", label: "Utilisateurs", icon: "user", roles: ["SUPERADMIN"] },
  { href: "/admin/livres", label: "Gestion livres", icon: "book", roles: ["SUPERADMIN"] },
  { href: "/admin/paiements", label: "Paiements", icon: "download", roles: ["SUPERADMIN"] },
  { href: "/mes-achats", label: "Mes achats", icon: "book", roles: ["CLIENT", "MANAGER", "SUPERADMIN"] }, 
  { href: "/admin/qcm", label: "QCM", icon: "shield", roles: ["SUPERADMIN", "MANAGER"] },
  { href: "/admin/formations", label: "Gestion formations", icon: "video", roles: ["SUPERADMIN"] },
  { href: "/admin/managers", label: "Managers", icon: "briefcase", roles: ["SUPERADMIN"] },

];

export function getLinksForRole(role) {
  if (!role) return NAV_LINKS.filter((link) => link.roles.includes("CLIENT"));
  return NAV_LINKS.filter((link) => link.roles.includes(role));
}