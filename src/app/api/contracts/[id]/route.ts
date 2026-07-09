import { NextRequest, NextResponse } from "next/server";
import { getServerSession } from "next-auth";
import { authOptions } from "@/lib/auth";
import { db } from "@/lib/db";

export async function GET(_req: NextRequest, { params }: { params: { id: string } }) {
  const session = await getServerSession(authOptions);
  if (!session?.user) {
    return NextResponse.json({ error: "Sign in required." }, { status: 401 });
  }

  const contract = await db.contract.findUnique({
    where: { id: params.id },
    include: { clauses: { orderBy: { createdAt: "asc" } } },
  });

  // Row-level check: not found AND not-yours both return 404 so we never
  // leak whether a given contract id exists to someone who doesn't own it.
  if (!contract || contract.userId !== (session.user as { id: string }).id) {
    return NextResponse.json({ error: "Contract not found." }, { status: 404 });
  }

  return NextResponse.json({ contract });
}

export async function DELETE(_req: NextRequest, { params }: { params: { id: string } }) {
  const session = await getServerSession(authOptions);
  if (!session?.user) {
    return NextResponse.json({ error: "Sign in required." }, { status: 401 });
  }

  const contract = await db.contract.findUnique({ where: { id: params.id } });
  if (!contract || contract.userId !== (session.user as { id: string }).id) {
    return NextResponse.json({ error: "Contract not found." }, { status: 404 });
  }

  await db.contract.delete({ where: { id: params.id } });
  return NextResponse.json({ deleted: true });
}
