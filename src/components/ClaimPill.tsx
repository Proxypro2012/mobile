import React, { useRef, useState } from "react";
import { View, Text, TouchableOpacity, Animated, StyleSheet } from "react-native";
import * as Haptics from "expo-haptics";
import type { Claim } from "../lib/types";
import { statusOf } from "../lib/verdict";

function ago(iso: string) {
  const m = Math.round((Date.now() - new Date(iso).getTime()) / 60000);
  if (m < 1) return "just now";
  if (m < 60) return `${m}m ago`;
  const h = Math.round(m / 60);
  return h < 24 ? `${h}h ago` : `${Math.round(h / 24)}d ago`;
}

// Upvote button with spring pop animation
function UpvoteButton({ count, onPress }: { count: number; onPress: () => void }) {
  const scale = useRef(new Animated.Value(1)).current;
  const [localCount, setLocalCount] = useState(count);
  const [voted, setVoted] = useState(false);

  const handlePress = () => {
    if (voted) return;
    // Spring pop microinteraction
    Animated.sequence([
      Animated.spring(scale, { toValue: 1.55, useNativeDriver: true, speed: 40, bounciness: 18 }),
      Animated.spring(scale, { toValue: 1, useNativeDriver: true, speed: 20, bounciness: 10 }),
    ]).start();
    Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Medium);
    setLocalCount((n) => n + 1);
    setVoted(true);
    onPress();
  };

  return (
    <TouchableOpacity activeOpacity={0.7} onPress={handlePress} style={st.upvoteBtn}>
      <Animated.Text
        style={[st.upvoteIcon, { transform: [{ scale }], color: voted ? "#378ADD" : "rgba(255,255,255,0.5)" }]}
      >
        ▲
      </Animated.Text>
      <Text style={[st.upvoteCount, { color: voted ? "#378ADD" : "rgba(255,255,255,0.45)" }]}>
        {localCount}
      </Text>
    </TouchableOpacity>
  );
}

export function ClaimPill({
  claim,
  selected,
  onPress,
  onUpvote,
}: {
  claim: Claim;
  selected: boolean;
  onPress: () => void;
  onUpvote: (id: string) => void;
}) {
  const s = statusOf(claim.status);
  const v = claim.verdict;
  const pressScale = useRef(new Animated.Value(1)).current;

  const handlePressIn = () => {
    Animated.spring(pressScale, {
      toValue: 0.97,
      useNativeDriver: true,
      speed: 50,
      bounciness: 0,
    }).start();
  };

  const handlePressOut = () => {
    Animated.spring(pressScale, {
      toValue: 1,
      useNativeDriver: true,
      speed: 30,
      bounciness: 12,
    }).start();
  };

  const handlePress = () => {
    Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
    onPress();
  };

  return (
    <Animated.View
      style={{ transform: [{ scale: pressScale }], marginHorizontal: 14, marginBottom: 10 }}
    >
      <TouchableOpacity
        activeOpacity={1}
        onPress={handlePress}
        onPressIn={handlePressIn}
        onPressOut={handlePressOut}
        style={[
          st.pill,
          selected && { borderColor: s.border, backgroundColor: "rgba(15,15,22,0.85)" },
        ]}
      >
        {/* Status color accent bar on left */}
        <View style={[st.accentBar, { backgroundColor: s.hex }]} />

        <View style={st.inner}>
          <View style={st.header}>
            <View style={st.headerText}>
              <Text style={st.label} numberOfLines={2}>
                {claim.text}
              </Text>
              <View style={st.meta}>
                <Text style={[st.badge, { color: s.hex }]}>{s.label}</Text>
                {v && <Text style={st.dot}>·</Text>}
                {v && <Text style={st.metaGray}>{v.confidence}%</Text>}
                <Text style={st.dot}>·</Text>
                <Text style={st.metaGray} numberOfLines={1}>
                  {claim.neighborhood.split("—")[0].trim()}
                </Text>
                <Text style={st.dot}>·</Text>
                <Text style={st.metaGray}>{ago(claim.submittedAt)}</Text>
              </View>
            </View>
            <View style={st.rightCol}>
              <UpvoteButton count={claim.upvotes} onPress={() => onUpvote(claim.id)} />
              <Text style={st.chevron}>›</Text>
            </View>
          </View>
        </View>
      </TouchableOpacity>
    </Animated.View>
  );
}

const st = StyleSheet.create({
  pill: {
    borderRadius: 20,
    borderWidth: 1,
    borderColor: "rgba(255,255,255,0.09)",
    backgroundColor: "rgba(15,15,22,0.72)",
    overflow: "hidden",
    flexDirection: "row",
  },
  accentBar: {
    width: 3,
    borderRadius: 2,
  },
  inner: {
    flex: 1,
    padding: 14,
  },
  header: {
    flexDirection: "row",
    alignItems: "flex-start",
    gap: 10,
  },
  headerText: {
    flex: 1,
    gap: 5,
  },
  rightCol: {
    alignItems: "center",
    gap: 6,
    paddingTop: 2,
  },
  label: {
    fontSize: 14,
    fontWeight: "600",
    color: "rgba(255,255,255,0.92)",
    lineHeight: 20,
  },
  meta: {
    flexDirection: "row",
    alignItems: "center",
    gap: 4,
    flexWrap: "wrap",
  },
  badge: {
    fontSize: 11,
    fontWeight: "800",
  },
  dot: {
    fontSize: 11,
    color: "rgba(255,255,255,0.25)",
  },
  metaGray: {
    fontSize: 11,
    color: "rgba(255,255,255,0.38)",
  },
  chevron: {
    fontSize: 18,
    color: "rgba(255,255,255,0.3)",
    lineHeight: 20,
  },
  upvoteBtn: {
    alignItems: "center",
    gap: 1,
    paddingHorizontal: 4,
  },
  upvoteIcon: {
    fontSize: 12,
    fontWeight: "800",
  },
  upvoteCount: {
    fontSize: 11,
    fontWeight: "700",
  },
});
