import React from "react";
import Link from "next/link";
import { redirect } from "next/navigation";
import { ArrowLeft, LayoutDashboard, ScrollText, ShieldCheck, Users, Wallet } from "lucide-react";
import AdminMobileNav, { AdminSectionTitle } from "./AdminMobileNav";
import AppLogo from "@/components/ui/AppLogo";
import ThemeToggle from "@/components/ThemeToggle";
import { getAdminSessionUser } from "@/lib/session";

const navItems = [
  { href: "/admin", label: "Visão Geral", icon: <LayoutDashboard size={18} /> },
  { href: "/admin/users", label: "Utilizadores", icon: <Users size={18} /> },
  { href: "/admin/payments", label: "Pagamentos", icon: <Wallet size={18} /> },
  { href: "/admin/audit-logs", label: "Auditoria", icon: <ScrollText size={18} /> },
];

export default async function AdminLayout({ children }: { children: React.ReactNode }) {
  const adminUser = await getAdminSessionUser();
  if (!adminUser) redirect("/admin-login");

  return (
    <div className="min-h-screen bg-background text-foreground">
      <aside className="hidden lg:block w-64 border-r border-border bg-card fixed inset-y-0 left-0 z-30">
        <div className="flex-1 flex flex-col h-screen sticky top-0">
          <div className="flex items-center gap-3 px-5 h-16 border-b border-border shrink-0">
            <AppLogo size={36} />
            <div className="min-w-0">
              <span className="font-bold text-sm leading-tight block truncate">Preparação Inteligente</span>
              <span className="block text-[10px] font-semibold text-primary uppercase tracking-wide">Painel de Administração</span>
            </div>
          </div>

          <nav className="flex-1 p-3 space-y-1 overflow-y-auto">
            <div className="px-3 pt-1 pb-2 text-[10px] font-bold uppercase tracking-wider text-muted-foreground">Gestão</div>
            {navItems.map((item) => (
              <Link
                key={item.href}
                href={item.href}
                className="flex items-center gap-3 px-3 py-2.5 rounded-[8px] text-sm font-bold text-muted-foreground hover:bg-muted hover:text-foreground transition-colors"
              >
                {item.icon}
                {item.label}
              </Link>
            ))}
          </nav>

          <div className="p-3 border-t border-border shrink-0 space-y-2">
            <div className="px-3 py-2.5 bg-muted/60 rounded-[8px] text-[11px] text-muted-foreground">
              <div className="flex items-center gap-1.5 font-bold text-foreground mb-0.5">
                <ShieldCheck size={13} className="text-primary" /> Modo administrador
              </div>
              Acesso restrito. Ações sensíveis são registadas.
            </div>
            <Link
              href="/"
              className="flex items-center gap-3 px-3 py-2.5 rounded-[8px] text-sm font-bold text-muted-foreground hover:bg-muted hover:text-foreground transition-colors"
            >
              <ArrowLeft size={18} />
              Voltar ao site
            </Link>
          </div>
        </div>
      </aside>

      <div className="lg:ml-64 min-h-screen flex flex-col">
        <header className="sticky top-0 z-20 w-full border-b border-border bg-background/60 backdrop-blur-md">
          <div className="flex items-center justify-between h-14 px-4 sm:px-6">
            <div className="flex items-center gap-3">
              <div>
                <span className="text-[11px] font-semibold text-primary uppercase tracking-wide">Admin</span>
                <span className="block text-sm font-bold"><AdminSectionTitle /></span>
              </div>
            </div>

            <ThemeToggle variant="compact" />
          </div>
        </header>

        <main className="flex-1 w-full mx-auto px-4 sm:px-6 py-4 pb-24 lg:pb-4">{children}</main>
      </div>
      <AdminMobileNav />
    </div>
  );
}
