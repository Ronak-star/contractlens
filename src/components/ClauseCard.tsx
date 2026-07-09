import RiskBadge from "@/components/RiskBadge";
import type { RiskLevel } from "@/types";

interface Props {
  title: string;
  riskLevel: RiskLevel;
  summary: string;
  pageHint?: string | null;
}

const BORDER: Record<RiskLevel, string> = {
  HIGH: "border-risk-high/40",
  MEDIUM: "border-risk-medium/40",
  LOW: "border-line",
};

export default function ClauseCard({ title, riskLevel, summary, pageHint }: Props) {
  return (
    <div className={`rounded-card border bg-surface p-4 ${BORDER[riskLevel]}`}>
      <div className="flex items-start justify-between gap-3">
        <p className="font-medium">{title}</p>
        <RiskBadge level={riskLevel} />
      </div>
      <p className="mt-2 text-sm text-muted">{summary}</p>
      {pageHint && <p className="mt-2 text-xs text-muted">{pageHint}</p>}
    </div>
  );
}
