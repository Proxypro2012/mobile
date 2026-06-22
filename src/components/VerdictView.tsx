import React from "react";
import { View, Text, StyleSheet, TouchableOpacity, Linking, ActivityIndicator, ScrollView } from "react-native";
import type { Claim, Source } from "../lib/types";
import { statusOf } from "../lib/verdict";
import { StatusBadge } from "./StatusBadge";

function ago(iso: string) {
  const m = Math.round((Date.now() - new Date(iso).getTime()) / 60000);
  if (m < 1) return "just now";
  if (m < 60) return `${m}m ago`;
  const h = Math.round(m / 60);
  return h < 24 ? `${h}h ago` : `${Math.round(h / 24)}d ago`;
}

function stanceHex(s: Source["stance"]) {
  return s === "supports" ? "#1D9E75" : s === "refutes" ? "#E24B4A" : "#9A9992";
}

export function VerdictView({ claim, analyzing, pendingText }: { claim: Claim | null; analyzing: boolean; pendingText: string }) {
  if (analyzing || (claim && !claim.verdict)) {
    const text = claim?.text ?? pendingText;
    return (
      <View style={s.analyzing}>
        <View style={s.row}><ActivityIndicator color="#378ADD" /><Text style={s.analyzingLabel}>Signal is analyzing…</Text></View>
        <Text style={s.claimText}>{text}</Text>
        <View style={s.skels}>
          <View style={[s.skel, { width: "75%" }]} /><View style={[s.skel, { width: "100%" }]} /><View style={[s.skel, { width: "85%" }]} />
        </View>
        <Text style={s.hint}>Searching credible local and national sources, weighing evidence, and writing a plain-language verdict.</Text>
      </View>
    );
  }
  if (!claim?.verdict) return null;
  const v = claim.verdict;
  const c = statusOf(v.label);
  return (
    <View style={s.wrap}>
      <View style={s.row}><StatusBadge status={v.label} large /><Text style={s.conf}>{v.confidence}% confidence</Text></View>
      <View style={s.barTrack}><View style={[s.barFill, { width: `${v.confidence}%`, backgroundColor: c.hex }]} /></View>

      <View style={s.claimCard}>
        <Text style={s.quote}>"</Text>
        <Text style={s.claimTxt}>{claim.text}</Text>
      </View>

      <Text style={s.summary}>{v.summary}</Text>

      {!!v.action && (
        <View style={[s.actionCard, { backgroundColor: c.surface, borderColor: c.border }]}>
          <Text style={[s.actionLabel, { color: c.hex }]}>⚡ WHAT TO DO</Text>
          <Text style={s.actionTxt}>{v.action}</Text>
        </View>
      )}

      {v.reasoning.length > 0 && (
        <View style={s.section}>
          <Text style={s.secTitle}>How Signal decided</Text>
          {v.reasoning.map((step, i) => (
            <View key={i} style={s.step}>
              <View style={s.stepNum}><Text style={s.stepN}>{i + 1}</Text></View>
              <View style={{ flex: 1 }}>
                <Text style={s.stepTitle}>{step.title}</Text>
                {!!step.detail && <Text style={s.stepDetail}>{step.detail}</Text>}
              </View>
            </View>
          ))}
        </View>
      )}

      <View style={s.section}>
        <Text style={s.secTitle}>{v.sources.length > 0 ? `${v.sources.length} source${v.sources.length > 1 ? "s" : ""} consulted` : "No credible source found"}</Text>
        {v.sources.map((src, i) => (
          <TouchableOpacity key={i} activeOpacity={0.7} onPress={() => Linking.openURL(src.url).catch(() => {})} style={s.source}>
            <View style={[s.stanceDot, { backgroundColor: stanceHex(src.stance) }]} />
            <View style={{ flex: 1 }}>
              <Text style={s.srcTitle} numberOfLines={1}>{src.title}</Text>
              <View style={s.row}><Text style={s.publisher} numberOfLines={1}>{src.publisher}</Text><Text style={[s.cred, { color: src.credibility === "high" ? "#1D9E75" : src.credibility === "medium" ? "#EF9F27" : "#E24B4A" }]}>{src.credibility}</Text></View>
            </View>
            <Text style={s.arrow}>↗</Text>
          </TouchableOpacity>
        ))}
      </View>

      <View style={[s.row, { justifyContent: "space-between", marginTop: 20 }]}>
        <Text style={s.footer}>{claim.neighborhood}</Text>
        <Text style={s.footer}>Analyzed {ago(v.analyzedAt)}{v.demo ? " · sample" : ""}</Text>
      </View>
      <View style={{ height: 40 }} />
    </View>
  );
}

const s = StyleSheet.create({
  wrap: { paddingHorizontal: 20, paddingTop: 6 },
  analyzing: { paddingHorizontal: 20, paddingTop: 8 },
  row: { flexDirection: "row", alignItems: "center", gap: 8 },
  analyzingLabel: { fontSize: 15, fontWeight: "700", color: "#378ADD" },
  claimText: { fontSize: 16, lineHeight: 24, color: "rgba(255,255,255,0.9)", marginTop: 16, fontWeight: "500" },
  skels: { marginTop: 20, gap: 10 },
  skel: { height: 12, borderRadius: 6, backgroundColor: "rgba(255,255,255,0.08)" },
  hint: { fontSize: 12, lineHeight: 18, color: "rgba(255,255,255,0.35)", marginTop: 18 },
  conf: { fontSize: 12, color: "rgba(255,255,255,0.4)", fontWeight: "600" },
  barTrack: { height: 6, borderRadius: 3, backgroundColor: "rgba(255,255,255,0.08)", overflow: "hidden", marginTop: 12 },
  barFill: { height: "100%", borderRadius: 3 },
  claimCard: { flexDirection: "row", gap: 8, backgroundColor: "rgba(255,255,255,0.07)", borderRadius: 16, borderWidth: 1, borderColor: "rgba(255,255,255,0.1)", padding: 14, marginTop: 16 },
  quote: { fontSize: 22, lineHeight: 22, color: "rgba(255,255,255,0.2)", fontWeight: "800" },
  claimTxt: { flex: 1, fontSize: 15, lineHeight: 22, color: "rgba(255,255,255,0.88)", fontWeight: "500" },
  summary: { fontSize: 15, lineHeight: 23, color: "rgba(255,255,255,0.62)", marginTop: 16 },
  actionCard: { borderRadius: 16, borderWidth: 1, padding: 14, marginTop: 16 },
  actionLabel: { fontSize: 11, fontWeight: "800", letterSpacing: 1 },
  actionTxt: { fontSize: 14, lineHeight: 21, color: "rgba(255,255,255,0.88)", marginTop: 4, fontWeight: "500" },
  section: { marginTop: 22, borderTopWidth: 1, borderTopColor: "rgba(255,255,255,0.07)", paddingTop: 18 },
  secTitle: { fontSize: 11, fontWeight: "800", letterSpacing: 1, color: "rgba(255,255,255,0.35)", textTransform: "uppercase" },
  step: { flexDirection: "row", gap: 12, marginTop: 14 },
  stepNum: { width: 22, height: 22, borderRadius: 11, backgroundColor: "rgba(255,255,255,0.08)", alignItems: "center", justifyContent: "center", marginTop: 1 },
  stepN: { fontSize: 11, fontWeight: "800", color: "rgba(255,255,255,0.4)" },
  stepTitle: { fontSize: 14, fontWeight: "700", color: "rgba(255,255,255,0.88)" },
  stepDetail: { fontSize: 13, lineHeight: 20, color: "rgba(255,255,255,0.45)", marginTop: 2 },
  source: { flexDirection: "row", alignItems: "center", gap: 11, backgroundColor: "rgba(255,255,255,0.06)", borderRadius: 12, borderWidth: 1, borderColor: "rgba(255,255,255,0.09)", padding: 12, marginTop: 10 },
  stanceDot: { width: 9, height: 9, borderRadius: 5 },
  srcTitle: { fontSize: 14, fontWeight: "600", color: "rgba(255,255,255,0.82)" },
  publisher: { fontSize: 11, color: "rgba(255,255,255,0.38)", flexShrink: 1 },
  cred: { fontSize: 9, fontWeight: "800", textTransform: "uppercase", letterSpacing: 0.5 },
  arrow: { fontSize: 16, color: "rgba(255,255,255,0.3)" },
  footer: { fontSize: 11, color: "rgba(255,255,255,0.3)" },
});
