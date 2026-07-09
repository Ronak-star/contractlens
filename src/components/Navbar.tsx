"use client";

import Link from "next/link";
import { signOut } from "next-auth/react";

export default function Navbar({ userName }: { userName: string }) {
  return (
    <header className="border-b border-line">
      <div className="mx-auto flex max-w-5xl items-center justify-between px-6 py-4">
        <Link href="/dashboard" className="font-medium">
          ContractLens
        </Link>
        <div className="flex items-center gap-4 text-sm text-muted">
          <span>{userName}</span>
          <button
            onClick={() => signOut({ callbackUrl: "/" })}
            className="rounded border border-line px-3 py-1.5 hover:bg-surface"
          >
            Log out
          </button>
        </div>
      </div>
    </header>
  );
}
