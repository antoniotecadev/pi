"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { LayoutDashboard, ScrollText, Users, Wallet } from "lucide-react";

export const ADMIN_NAV = [
  { href: "/admin", label: "Visão Geral", icon: LayoutDashboard },
  { href: "/admin/users", label: "Utilizadores", icon: Users },
  { href: "/admin/payments", label: "Pagamentos", icon: Wallet },
  { href: "/admin/audit-logs", label: "Auditoria", icon: ScrollText },
];

function isActive(pathname: string, href: string) {
  return href === "/admin" ? pathname === "/admin" : pathname.startsWith(href);
}

/** Título da secção actual (cabeçalho). */
export function AdminSectionTitle() {
  const pathname = usePathname() ?? "/admin";
  return <>{ADMIN_NAV.find((item) => isActive(pathname, item.href))?.label ?? "Administração"}</>;
}

/** Barra de navegação inferior do painel em telemóvel (a lateral só aparece em ecrãs grandes). */
export default function AdminMobileNav() {
  const pathname = usePathname() ?? "/admin";
  return (
    <nav className="lg:hidden fixed inset-x-0 bottom-0 z-30 border-t border-border bg-card/95 backdrop-blur pb-safe" aria-label="Navegação do painel">
      <ul className="grid grid-cols-4">
        {ADMIN_NAV.map(({ href, label, icon: Icon }) => {
          const active = isActive(pathname, href);
          return (
            <li key={href}>
              <Link
                href={href}
                aria-current={active ? "page" : undefined}
                className={`flex min-h-14 flex-col items-center justify-center gap-0.5 text-[11px] font-bold ${active ? "text-primary" : "text-muted-foreground"}`}
              >
                <Icon size={19} />
                {label}
              </Link>
            </li>
          );
        })}
      </ul>
    </nav>
  );
}
