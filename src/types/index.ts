import { z } from "zod";

export const RISK_LEVELS = ["HIGH", "MEDIUM", "LOW"] as const;
export type RiskLevel = (typeof RISK_LEVELS)[number];

export const CONTRACT_STATUS = ["PENDING", "ANALYZING", "COMPLETE", "ERROR"] as const;
export type ContractStatus = (typeof CONTRACT_STATUS)[number];

// Shape the AI model must return. Validated with zod so a malformed or
// hallucinated response never reaches the database.
export const ClauseSchema = z.object({
  title: z.string().min(1).max(120),
  riskLevel: z.enum(RISK_LEVELS),
  summary: z.string().min(1).max(500),
  pageHint: z.string().max(60).optional(),
});

export const ClauseExtractionSchema = z.object({
  clauses: z.array(ClauseSchema).max(60),
});

export type ClauseExtractionResult = z.infer<typeof ClauseExtractionSchema>;

export const RegisterSchema = z.object({
  name: z.string().min(2).max(80),
  email: z.string().email(),
  password: z.string().min(8).max(72),
});
