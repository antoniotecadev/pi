"use client";

import React from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";

export default function AdminLayout({ children }: { children: React.ReactNode }) {
  const router = useRouter();

  React.useEffect(() => {
    try {
      const role = localStorage.getItem("role");
      if (role !== "admin") {
        router.push("/");
      }
    } catch (e) {
      router.push("/");
    }
  }, [router]);

  return (
    <div className="min-h-screen bg-background text-foreground flex">
      <aside className="w-64 border-r border-border p-4 hidden md:block">
        <div className="mb-6">
          <Link href="/" className="text-lg font-semibold">
            Admin
          </Link>
        </div>
        <nav className="space-y-2">
          <Link href="/admin" className="block py-2 px-3 rounded hover:bg-muted">
            Overview
          </Link>
          <Link href="/admin/users" className="block py-2 px-3 rounded hover:bg-muted">
            Users
          </Link>
        </nav>
      </aside>

      <main className="flex-1 p-6">
        <div className="max-w-full mx-auto">{children}</div>
      </main>
    </div>
  );
}
