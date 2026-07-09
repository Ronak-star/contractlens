import { getServerSession } from "next-auth";
import Link from "next/link";
import { authOptions } from "@/lib/auth";
import { db } from "@/lib/db";
import Navbar from "@/components/Navbar";
import UploadForm from "@/components/UploadForm";

const STATUS_LABEL: Record<string, string> = {
  PENDING: "Queued",
  ANALYZING: "Analyzing…",
  COMPLETE: "Complete",
  ERROR: "Failed",
};

const STATUS_STYLE: Record<string, string> = {
  PENDING: "text-muted",
  ANALYZING: "text-risk-medium",
  COMPLETE: "text-risk-low",
  ERROR: "text-risk-high",
};

export default async function DashboardPage() {
  const session = await getServerSession(authOptions);
  const userId = (session!.user as { id: string }).id;

  const contracts = await db.contract.findMany({
    where: { userId },
    orderBy: { uploadedAt: "desc" },
    include: { _count: { select: { clauses: true } } },
  });

  const highRiskTotal = await db.clause.count({
    where: { riskLevel: "HIGH", contract: { userId } },
  });

  return (
    <>
      <Navbar userName={session!.user!.name ?? "Account"} />
      <main className="mx-auto max-w-5xl px-6 py-10">
        <div className="mb-8 grid grid-cols-3 gap-4">
          <div className="rounded-card bg-surface p-4">
            <p className="text-xs text-muted">Contracts</p>
            <p className="mt-1 text-2xl font-medium">{contracts.length}</p>
          </div>
          <div className="rounded-card bg-surface p-4">
            <p className="text-xs text-muted">High-risk clauses</p>
            <p className="mt-1 text-2xl font-medium text-risk-high">{highRiskTotal}</p>
          </div>
          <div className="rounded-card bg-surface p-4">
            <p className="text-xs text-muted">Analyzing now</p>
            <p className="mt-1 text-2xl font-medium">
              {contracts.filter((c) => c.status === "ANALYZING").length}
            </p>
          </div>
        </div>

        <div className="mb-6 rounded-card border border-line bg-surface p-4">
          <p className="mb-3 text-sm font-medium">Upload a new contract</p>
          <UploadForm />
        </div>

        {contracts.length === 0 ? (
          <div className="rounded-card border border-dashed border-line p-10 text-center">
            <p className="font-medium">Upload your first contract</p>
            <p className="mt-1 text-sm text-muted">
              We'll extract every clause worth a second look, in under a minute.
            </p>
          </div>
        ) : (
          <ul className="divide-y divide-line rounded-card border border-line bg-surface">
            {contracts.map((c) => (
              <li key={c.id}>
                <Link
                  href={`/dashboard/${c.id}`}
                  className="flex items-center justify-between px-4 py-3 hover:bg-paper"
                >
                  <div>
                    <p className="font-medium">{c.fileName}</p>
                    <p className="text-xs text-muted">
                      Uploaded {new Date(c.uploadedAt).toLocaleDateString()} ·{" "}
                      {c._count.clauses} clause{c._count.clauses === 1 ? "" : "s"}
                    </p>
                  </div>
                  <span className={`text-sm font-medium ${STATUS_STYLE[c.status]}`}>
                    {STATUS_LABEL[c.status] ?? c.status}
                  </span>
                </Link>
              </li>
            ))}
          </ul>
        )}
      </main>
    </>
  );
}
