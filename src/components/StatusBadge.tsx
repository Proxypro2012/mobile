import React from "react";
import { View, Text, StyleSheet } from "react-native";
import type { ClaimStatus } from "../lib/types";
import { statusOf } from "../lib/verdict";

export function StatusBadge({ status, large }: { status: ClaimStatus; large?: boolean }) {
  const s = statusOf(status);
  return (
    <View style={[styles.badge, { backgroundColor: s.surface, borderColor: s.border }, large && styles.lg]}>
      <View style={[styles.dot, { backgroundColor: s.hex }]} />
      <Text style={[styles.label, { color: s.hex }, large && styles.lgText]}>{s.label}</Text>
    </View>
  );
}

const styles = StyleSheet.create({
  badge: { flexDirection: "row", alignItems: "center", alignSelf: "flex-start", borderRadius: 999, borderWidth: 1, paddingHorizontal: 11, paddingVertical: 5, gap: 6 },
  lg: { paddingHorizontal: 14, paddingVertical: 7 },
  dot: { width: 7, height: 7, borderRadius: 4 },
  label: { fontSize: 12, fontWeight: "700", letterSpacing: 0.2 },
  lgText: { fontSize: 15 },
});
