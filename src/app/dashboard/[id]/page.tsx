import { getServerSession } from "next-auth";
import { notFound } from "next/navigation";
import Link from "next/link";
import { authOptions } from "@/lib/auth";
import { db } from "@/lib/db";
import Navbar from "@/components/Navbar";
import ClauseCard from "@/components/ClauseCard";
import DeleteContractButton from "@/components/DeleteContractButton";
import type { RiskLevel } from "@/types";

const RISK_ORDER: Record<string, number> = { HIGH: 0, MEDIUM: 1, LOW: 2 };

export default async function ContractDetailPage({ params }: { params: { id: string } }) {
  const session = await getServerSession(authOptions);
  const userId = (session!.user as { id: string }).id;

  const contract = await db.contract.findUnique({
    where: { id: params.id },
    include: { clauses: true },
  });

  if (!contract || contract.userId !== userId) {
    notFound();
  }

  const sortedClauses = [...contract.clauses].sort(
    (a, b) => (RISK_ORDER[a.riskLevel] ?? 3) - (RISK_ORDER[b.riskLevel] ?? 3)
  );
  const highCount = contract.clauses.filter((c) => c.riskLevel === "HIGH").length;
  const mediumCount = contract.clauses.filter((c) => c.riskLevel === "MEDIUM").length;

  return (
    <>
      <Navbar userName={session!.user!.name ?? "Account"} />
      <main className="mx-auto max-w-3xl px-6 py-10">
        <Link href="/dashboard" className="text-sm text-muted hover:text-ink">
          ← Back to contracts
        </Link>

        <div className="mt-3 flex items-start justify-between gap-4">
          <div>
            <h1 className="text-xl font-medium">{contract.fileName}</h1>
            <p className="mt-1 text-sm text-muted">
              {contract.pageCount > 0 ? `${contract.pageCount} pages · ` : ""}
              Uploaded {new Date(contract.uploadedAt).toLocaleString()}
            </p>
          </div>
          <DeleteContractButton contractId={contract.id} />
        </div>

        {contract.status === "ANALYZING" && (
          <div className="mt-8 rounded-card border border-line bg-surface p-6 text-center">
            <p className="font-medium">Analyzing this contract…</p>
            <p className="mt-1 text-sm text-muted">Refresh in a moment — this usually takes under a minute.</p>
          </div>
        )}

        {contract.status === "ERROR" && (
          <div className="mt-8 rounded-card border border-risk-high/40 bg-risk-highBg p-6">
            <p className="font-medium text-risk-high">Analysis failed</p>
            <p className="mt-1 text-sm text-risk-high">
              {contract.errorMessage ?? "Something went wrong reading this file."}
            </p>
          </div>
        )}

        {contract.status === "COMPLETE" && (
          <>
            <div className="mt-6 grid grid-cols-3 gap-4">
              <div className="rounded-card bg-surface p-4">
                <p className="text-xs text-muted">Clauses found</p>
                <p className="mt-1 text-2xl font-medium">{contract.clauses.length}</p>
              </div>
              <div className="rounded-card bg-surface p-4">
                <p className="text-xs text-muted">High risk</p>
                <p className="mt-1 text-2xl font-medium text-risk-high">{highCount}</p>
              </div>
              <div className="rounded-card bg-surface p-4">
                <p className="text-xs text-muted">Medium risk</p>
                <p className="mt-1 text-2xl font-medium text-risk-medium">{mediumCount}</p>
              </div>
            </div>

            {sortedClauses.length === 0 ? (
              <p className="mt-8 text-sm text-muted">
                No clauses were extracted from this file — it may not be a contract, or the PDF text
                wasn't readable.
              </p>
            ) : (
              <div className="mt-8 flex flex-col gap-3">
                {sortedClauses.map((clause) => (
                  <ClauseCard
                    key={clause.id}
                    title={clause.title}
                    riskLevel={clause.riskLevel as RiskLevel}
                    summary={clause.summary}
                    pageHint={clause.pageHint}
                  />
                ))}
              </div>
            )}
          </>
        )}
      </main>
    </>
  );
}
