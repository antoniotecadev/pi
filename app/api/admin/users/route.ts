import { NextResponse } from "next/server";

const now = new Date();

const sampleUsers = [
  {
    id: "u_1",
    name: "Alice Silva",
    email: "alice@example.com",
    avatar: undefined,
    createdAt: new Date(now.getTime() - 1000 * 60 * 60 * 24 * 40).toISOString(),
    lastLogin: new Date(now.getTime() - 1000 * 60 * 60 * 2).toISOString(),
    status: "active",
    accountType: "premium",
    accesses: 124,
  },
  {
    id: "u_2",
    name: "Bruno Costa",
    email: "bruno@example.com",
    avatar: undefined,
    createdAt: new Date(now.getTime() - 1000 * 60 * 60 * 24 * 10).toISOString(),
    lastLogin: new Date(now.getTime() - 1000 * 60 * 60 * 24).toISOString(),
    status: "inactive",
    accountType: "free",
    accesses: 12,
  },
  {
    id: "u_3",
    name: "Carla Mendes",
    email: "carla@example.com",
    avatar: undefined,
    createdAt: new Date(now.getTime() - 1000 * 60 * 60 * 24 * 2).toISOString(),
    lastLogin: new Date(now.getTime() - 1000 * 60 * 10).toISOString(),
    status: "active",
    accountType: "free",
    accesses: 7,
  },
];

export async function GET() {
  return NextResponse.json({ users: sampleUsers });
}
