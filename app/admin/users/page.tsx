"use client";

import React, { useEffect, useState } from "react";
import Image from "next/image";

type User = {
  id: string;
  name: string;
  email: string;
  avatar?: string;
  createdAt: string;
  lastLogin?: string;
  status: "active" | "inactive" | "banned";
  accountType: "premium" | "free";
  accesses: number;
};

export default function AdminUsersPage() {
  const [users, setUsers] = useState<User[]>([]);
  const [q, setQ] = useState("");
  const [page, setPage] = useState(1);

  useEffect(() => {
    fetch("/api/admin/users")
      .then((r) => r.json())
      .then((data) => setUsers(data.users || []))
      .catch(() => setUsers([]));
  }, []);

  const filtered = users.filter((u) => {
    const s = q.toLowerCase();
    return (
      u.name.toLowerCase().includes(s) ||
      u.email.toLowerCase().includes(s) ||
      u.id.toLowerCase().includes(s)
    );
  });

  const perPage = 10;
  const paged = filtered.slice((page - 1) * perPage, page * perPage);

  return (
    <div>
      <header className="flex items-center justify-between mb-6">
        <h1 className="text-2xl font-semibold">Usuários</h1>
        <div className="flex items-center gap-2">
          <input
            value={q}
            onChange={(e) => setQ(e.target.value)}
            placeholder="Pesquisar por nome, email ou ID"
            className="border border-border rounded px-3 py-2"
          />
        </div>
      </header>

      <div className="bg-card border border-border rounded-[8px] overflow-auto">
        <table className="w-full table-fixed">
          <thead className="text-sm text-muted-foreground">
            <tr>
              <th className="p-3 text-left">Usuário</th>
              <th className="p-3 text-left">Cadastro</th>
              <th className="p-3 text-left">Último acesso</th>
              <th className="p-3 text-left">Status</th>
              <th className="p-3 text-left">Tipo</th>
              <th className="p-3 text-left">Acessos</th>
              <th className="p-3 text-left">Ações</th>
            </tr>
          </thead>
          <tbody>
            {paged.map((u) => (
              <tr key={u.id} className="border-t border-border">
                <td className="p-3">
                  <div className="flex items-center gap-3">
                    {u.avatar ? (
                      // Using Image for consistency with project, but fallback to img if needed
                      <Image src={u.avatar} alt={u.name} width={40} height={40} className="rounded-full" />
                    ) : (
                      <div className="w-10 h-10 rounded-full bg-muted flex items-center justify-center">{u.name[0]}</div>
                    )}
                    <div>
                      <div className="font-medium">{u.name}</div>
                      <div className="text-sm text-muted-foreground">{u.email}</div>
                    </div>
                  </div>
                </td>
                <td className="p-3">{new Date(u.createdAt).toLocaleString()}</td>
                <td className="p-3">{u.lastLogin ? new Date(u.lastLogin).toLocaleString() : '-'}</td>
                <td className="p-3">{u.status}</td>
                <td className="p-3">{u.accountType}</td>
                <td className="p-3">{u.accesses}</td>
                <td className="p-3">
                  <div className="flex gap-2">
                    <a href={`/admin/users/${u.id}`} className="px-3 py-1 rounded bg-primary text-primary-foreground">Abrir</a>
                    <button className="px-3 py-1 rounded border">Editar</button>
                  </div>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      <div className="mt-4 flex items-center justify-between">
        <div className="text-sm text-muted-foreground">{filtered.length} resultados</div>
        <div className="flex gap-2">
          <button onClick={() => setPage((p) => Math.max(1, p - 1))} className="px-3 py-1 border rounded">Anterior</button>
          <div className="px-3 py-1 border rounded">{page}</div>
          <button onClick={() => setPage((p) => p + 1)} className="px-3 py-1 border rounded">Próxima</button>
        </div>
      </div>
    </div>
  );
}
