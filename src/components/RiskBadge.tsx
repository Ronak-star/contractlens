import type { RiskLevel } from "@/types";

const STYLES: Record<RiskLevel, string> = {
  HIGH: "bg-risk-highBg text-risk-high",
  MEDIUM: "bg-risk-mediumBg text-risk-medium",
  LOW: "bg-risk-lowBg text-risk-low",
};

const LABELS: Record<RiskLevel, string> = {
  HIGH: "High risk",
  MEDIUM: "Medium risk",
  LOW: "Low risk",
};

export default function RiskBadge({ level }: { level: RiskLevel }) {
  return (
    <span className={`whitespace-nowrap rounded-full px-3 py-1 text-xs font-medium ${STYLES[level]}`}>
      {LABELS[level]}
    </span>
  );
}
