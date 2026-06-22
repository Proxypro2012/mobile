export type VerdictLabel = "Verified" | "Misleading" | "Unverified" | "False";
export type ClaimStatus = VerdictLabel | "Pending";
export type SourceStance = "supports" | "refutes" | "context";
export type Credibility = "high" | "medium" | "low";

export interface Source {
  title: string; url: string; publisher: string;
  credibility: Credibility; stance: SourceStance;
}
export interface ReasoningStep { title: string; detail: string; }
export interface Verdict {
  label: VerdictLabel; confidence: number; summary: string; action: string;
  reasoning: ReasoningStep[]; sources: Source[];
  analyzedAt: string; model: string; demo: boolean;
}
export interface Claim {
  id: string; text: string; lat: number; lng: number;
  zip: string; place: string; neighborhood: string;
  submittedAt: string; sessionId: string; upvotes: number;
  status: ClaimStatus; verdict: Verdict | null;
}
