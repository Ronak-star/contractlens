"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";

export default function DeleteContractButton({ contractId }: { contractId: string }) {
  const router = useRouter();
  const [confirming, setConfirming] = useState(false);
  const [deleting, setDeleting] = useState(false);

  async function handleDelete() {
    setDeleting(true);
    const res = await fetch(`/api/contracts/${contractId}`, { method: "DELETE" });
    if (res.ok) {
      router.push("/dashboard");
      router.refresh();
    } else {
      setDeleting(false);
    }
  }

  if (confirming) {
    return (
      <div className="flex items-center gap-2 text-sm">
        <span className="text-muted">Delete this contract?</span>
        <button
          onClick={handleDelete}
          disabled={deleting}
          className="rounded bg-risk-high px-3 py-1.5 font-medium text-white disabled:opacity-60"
        >
          {deleting ? "Deleting…" : "Confirm"}
        </button>
        <button onClick={() => setConfirming(false)} className="rounded border border-line px-3 py-1.5">
          Cancel
        </button>
      </div>
    );
  }

  return (
    <button
      onClick={() => setConfirming(true)}
      className="rounded border border-line px-3 py-1.5 text-sm text-muted hover:bg-paper"
    >
      Delete
    </button>
  );
}
