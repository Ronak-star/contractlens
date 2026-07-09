"use client";

import { useRef, useState } from "react";
import { useRouter } from "next/navigation";

export default function UploadForm() {
  const router = useRouter();
  const fileInput = useRef<HTMLInputElement>(null);
  const [uploading, setUploading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  async function handleUpload(e: React.FormEvent) {
    e.preventDefault();
    setError(null);

    const file = fileInput.current?.files?.[0];
    if (!file) {
      setError("Choose a PDF first.");
      return;
    }

    setUploading(true);
    const formData = new FormData();
    formData.append("file", file);

    try {
      const res = await fetch("/api/contracts", { method: "POST", body: formData });
      const data = await res.json();

      if (!res.ok) {
        setError(data.error ?? "Analysis failed. Try a different file.");
        setUploading(false);
        return;
      }

      if (fileInput.current) fileInput.current.value = "";
      router.push(`/dashboard/${data.contractId}`);
      router.refresh();
    } catch {
      setError("Upload failed. Check your connection and try again.");
      setUploading(false);
    }
  }

  return (
    <form onSubmit={handleUpload} className="flex flex-wrap items-center gap-3">
      <input
        ref={fileInput}
        type="file"
        accept="application/pdf"
        className="text-sm"
        disabled={uploading}
      />
      <button
        type="submit"
        disabled={uploading}
        className="rounded bg-accent px-4 py-2 text-sm font-medium text-white hover:bg-accent/90 disabled:opacity-60"
      >
        {uploading ? "Analyzing… this can take up to a minute" : "Upload and analyze"}
      </button>
      {error && <p className="w-full text-sm text-risk-high">{error}</p>}
    </form>
  );
}
