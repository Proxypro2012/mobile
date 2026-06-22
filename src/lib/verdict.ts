import type { ClaimStatus } from "./types";
export interface StatusConfig {
  label: string; meaning: string; hex: string;
  surface: string; border: string; glow: string;
}
export const STATUS: Record<ClaimStatus, StatusConfig> = {
  Verified:   { label: "Verified",   meaning: "Confirmed by credible sources",        hex: "#1D9E75", surface: "rgba(29,158,117,0.16)",  border: "rgba(29,158,117,0.42)",  glow: "rgba(29,158,117,0.55)" },
  Misleading: { label: "Misleading", meaning: "Partly true or missing key context",   hex: "#EF9F27", surface: "rgba(239,159,39,0.16)",  border: "rgba(239,159,39,0.42)",  glow: "rgba(239,159,39,0.55)" },
  Unverified: { label: "Unverified", meaning: "Not enough evidence to decide",        hex: "#9A9992", surface: "rgba(154,153,146,0.18)", border: "rgba(154,153,146,0.42)", glow: "rgba(154,153,146,0.45)" },
  False:      { label: "False",      meaning: "Contradicted by credible sources",     hex: "#E24B4A", surface: "rgba(226,75,74,0.16)",   border: "rgba(226,75,74,0.42)",   glow: "rgba(226,75,74,0.6)" },
  Pending:    { label: "Pending",    meaning: "Signal is analyzing this claim",       hex: "#378ADD", surface: "rgba(55,138,221,0.18)",  border: "rgba(55,138,221,0.44)",  glow: "rgba(55,138,221,0.6)" },
};
export function statusOf(s: ClaimStatus): StatusConfig {
  return STATUS[s] ?? STATUS.Unverified;
}
