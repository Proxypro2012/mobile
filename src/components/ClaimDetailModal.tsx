import React from "react";
import {
  View,
  Text,
  Modal,
  StyleSheet,
  TouchableOpacity,
  ScrollView,
  Animated,
  Platform,
} from "react-native";
import { BlurView } from "expo-blur";
import { LinearGradient } from "expo-linear-gradient";
import { useSafeAreaInsets } from "react-native-safe-area-context";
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

function stanceHex(s: "supports" | "refutes" | "context") {
  return s === "supports" ? "#1D9E75" : s === "refutes" ? "#E24B4A" : "#9A9992";
}

export function ClaimDetailModal({
  claim,
  visible,
  onClose,
  onDelete,
}: {
  claim: Claim | null;
  visible: boolean;
  onClose: () => void;
  onDelete?: (id: string) => void;
}) {
  const insets = useSafeAreaInsets();
  const slideAnim = React.useRef(new Animated.Value(0)).current;

  React.useEffect(() => {
    if (visible) {
      Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Medium);
      Animated.spring(slideAnim, {
        toValue: 1,
        useNativeDriver: true,
        damping: 28,
        stiffness: 280,
        mass: 0.9,
      }).start();
    } else {
      Animated.spring(slideAnim, {
        toValue: 0,
        useNativeDriver: true,
        damping: 24,
        stiffness: 240,
        mass: 0.8,
      }).start();
    }
  }, [visible, slideAnim]);

  if (!claim) return null;

  const s = statusOf(claim.status);
  const v = claim.verdict;

  const translateY = slideAnim.interpolate({
    inputRange: [0, 1],
    outputRange: [800, 0],
  });

  const opacity = slideAnim.interpolate({
    inputRange: [0, 0.3, 1],
    outputRange: [0, 0.6, 1],
  });

  return (
    <Modal
      visible={visible}
      transparent
      animationType="none"
      onRequestClose={onClose}
      statusBarTranslucent
    >
      <View style={st.overlay}>
        {/* Backdrop */}
        <TouchableOpacity
          activeOpacity={1}
          onPress={onClose}
          style={StyleSheet.absoluteFill}
        >
          <Animated.View style={[StyleSheet.absoluteFill, { opacity }]}>
            <BlurView
              intensity={Platform.OS === "ios" ? 24 : 32}
              tint="dark"
              style={StyleSheet.absoluteFill}
            />
            <View
              style={[StyleSheet.absoluteFill, { backgroundColor: "rgba(0,0,0,0.4)" }]}
            />
          </Animated.View>
        </TouchableOpacity>

        {/* Modal Sheet */}
        <Animated.View
          style={[
            st.modal,
            {
              transform: [{ translateY }],
              paddingBottom: insets.bottom + 24,
            },
          ]}
        >
          {/* Glass background */}
          <View style={st.glassClip}>
            <BlurView
              intensity={Platform.OS === "ios" ? 96 : 128}
              tint="dark"
              style={StyleSheet.absoluteFill}
            />
            <View
              style={[StyleSheet.absoluteFill, { backgroundColor: "rgba(12,12,20,0.65)" }]}
            />
            <LinearGradient
              colors={["rgba(255,255,255,0.09)", "rgba(255,255,255,0.0)"]}
              locations={[0, 0.4]}
              style={StyleSheet.absoluteFill}
            />
            <View style={st.edge1} />
            <View style={st.edge2} />
          </View>

          {/* Drag indicator */}
          <View style={st.dragHandle}>
            <View style={st.dragBar} />
          </View>

          {/* Content */}
          <ScrollView
            showsVerticalScrollIndicator={false}
            contentContainerStyle={st.content}
            bounces
          >
            {/* Header */}
            <View style={st.header}>
              <View style={[st.statusDot, { backgroundColor: s.hex }]} />
              <View style={{ flex: 1 }}>
                <Text style={st.claimText}>{claim.text}</Text>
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
            </View>

            {v && (
              <>
                {/* Confidence bar */}
                <View style={st.barTrack}>
                  <View
                    style={[
                      st.barFill,
                      { width: `${v.confidence}%`, backgroundColor: s.hex },
                    ]}
                  />
                </View>

                {/* Summary */}
                <Text style={st.summary}>{v.summary}</Text>

                {/* Action */}
                {!!v.action && (
                  <View
                    style={[
                      st.actionCard,
                      { backgroundColor: "rgba(0,0,0,0.4)", borderColor: s.border },
                    ]}
                  >
                    <Text style={[st.actionLabel, { color: s.hex }]}>WHAT TO DO</Text>
                    <Text style={st.actionText}>{v.action}</Text>
                  </View>
                )}

                {/* Reasoning */}
                {v.reasoning.length > 0 && (
                  <View style={st.section}>
                    <Text style={st.secLabel}>HOW SIGNAL DECIDED</Text>
                    {v.reasoning.map((step, i) => (
                      <View key={i} style={st.step}>
                        <View style={st.stepNum}>
                          <Text style={st.stepN}>{i + 1}</Text>
                        </View>
                        <View style={{ flex: 1 }}>
                          <Text style={st.stepTitle}>{step.title}</Text>
                          {!!step.detail && <Text style={st.stepDetail}>{step.detail}</Text>}
                        </View>
                      </View>
                    ))}
                  </View>
                )}

                {/* Sources */}
                {v.sources.length > 0 && (
                  <View style={st.section}>
                    <Text style={st.secLabel}>
                      {v.sources.length} SOURCE{v.sources.length > 1 ? "S" : ""}
                    </Text>
                    {v.sources.map((src, i) => (
                      <View key={i} style={st.source}>
                        <View style={[st.stanceDot, { backgroundColor: stanceHex(src.stance) }]} />
                        <Text style={st.srcTitle} numberOfLines={1}>
                          {src.title}
                        </Text>
                      </View>
                    ))}
                  </View>
                )}
              </>
            )}

            {/* Actions */}
            <View style={st.actions}>
              {onDelete && (
                <TouchableOpacity
                  onPress={() => {
                    Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Medium);
                    onDelete(claim.id);
                    onClose();
                  }}
                  style={st.deleteBtn}
                >
                  <Text style={st.deleteBtnText}>Delete Signal</Text>
                </TouchableOpacity>
              )}
              <TouchableOpacity
                onPress={() => {
                  Haptics.selectionAsync();
                  onClose();
                }}
                style={st.closeBtn}
              >
                <Text style={st.closeBtnText}>Close</Text>
              </TouchableOpacity>
            </View>
          </ScrollView>
        </Animated.View>
      </View>
    </Modal>
  );
}

const st = StyleSheet.create({
  overlay: {
    flex: 1,
    justifyContent: "flex-end",
  },
  modal: {
    maxHeight: "92%",
    borderTopLeftRadius: 32,
    borderTopRightRadius: 32,
    overflow: "hidden",
  },
  glassClip: {
    ...StyleSheet.absoluteFillObject,
    borderTopLeftRadius: 32,
    borderTopRightRadius: 32,
    overflow: "hidden",
  },
  edge1: {
    position: "absolute",
    top: 0,
    left: 0,
    right: 0,
    height: 1,
    backgroundColor: "rgba(255,255,255,0.2)",
  },
  edge2: {
    position: "absolute",
    top: 1,
    left: 0,
    right: 0,
    height: 1,
    backgroundColor: "rgba(255,255,255,0.08)",
  },
  dragHandle: {
    alignItems: "center",
    paddingTop: 12,
    paddingBottom: 8,
  },
  dragBar: {
    width: 40,
    height: 4,
    borderRadius: 2,
    backgroundColor: "rgba(255,255,255,0.3)",
  },
  content: {
    padding: 20,
    paddingTop: 8,
  },
  header: {
    flexDirection: "row",
    gap: 12,
    marginBottom: 20,
  },
  statusDot: {
    width: 10,
    height: 10,
    borderRadius: 5,
    marginTop: 6,
  },
  claimText: {
    fontSize: 17,
    fontWeight: "700",
    color: "rgba(255,255,255,0.96)",
    lineHeight: 24,
    marginBottom: 8,
  },
  meta: {
    flexDirection: "row",
    alignItems: "center",
    gap: 5,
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
    color: "rgba(255,255,255,0.4)",
  },
  barTrack: {
    height: 6,
    borderRadius: 3,
    backgroundColor: "rgba(255,255,255,0.1)",
    overflow: "hidden",
    marginBottom: 16,
  },
  barFill: {
    height: "100%",
    borderRadius: 3,
  },
  summary: {
    fontSize: 14,
    lineHeight: 22,
    color: "rgba(255,255,255,0.72)",
    marginBottom: 16,
  },
  actionCard: {
    borderRadius: 16,
    borderWidth: 1,
    padding: 16,
    marginBottom: 18,
  },
  actionLabel: {
    fontSize: 10,
    fontWeight: "800",
    letterSpacing: 1.2,
    marginBottom: 6,
  },
  actionText: {
    fontSize: 14,
    lineHeight: 21,
    color: "rgba(255,255,255,0.88)",
    fontWeight: "500",
  },
  section: {
    marginTop: 16,
    borderTopWidth: 1,
    borderTopColor: "rgba(255,255,255,0.08)",
    paddingTop: 16,
  },
  secLabel: {
    fontSize: 10,
    fontWeight: "800",
    letterSpacing: 1.2,
    color: "rgba(255,255,255,0.35)",
    marginBottom: 12,
  },
  step: {
    flexDirection: "row",
    gap: 12,
    marginBottom: 12,
  },
  stepNum: {
    width: 22,
    height: 22,
    borderRadius: 11,
    backgroundColor: "rgba(255,255,255,0.1)",
    alignItems: "center",
    justifyContent: "center",
  },
  stepN: {
    fontSize: 11,
    fontWeight: "800",
    color: "rgba(255,255,255,0.5)",
  },
  stepTitle: {
    fontSize: 14,
    fontWeight: "700",
    color: "rgba(255,255,255,0.88)",
  },
  stepDetail: {
    fontSize: 13,
    lineHeight: 20,
    color: "rgba(255,255,255,0.5)",
    marginTop: 3,
  },
  source: {
    flexDirection: "row",
    alignItems: "center",
    gap: 10,
    marginBottom: 8,
  },
  stanceDot: {
    width: 8,
    height: 8,
    borderRadius: 4,
  },
  srcTitle: {
    fontSize: 13,
    color: "rgba(255,255,255,0.65)",
    flex: 1,
  },
  actions: {
    marginTop: 24,
    gap: 12,
  },
  deleteBtn: {
    paddingVertical: 14,
    paddingHorizontal: 20,
    borderRadius: 14,
    backgroundColor: "rgba(226,75,74,0.14)",
    borderWidth: 1,
    borderColor: "rgba(226,75,74,0.3)",
    alignItems: "center",
  },
  deleteBtnText: {
    fontSize: 15,
    fontWeight: "700",
    color: "#E24B4A",
  },
  closeBtn: {
    paddingVertical: 14,
    paddingHorizontal: 20,
    borderRadius: 14,
    backgroundColor: "rgba(255,255,255,0.08)",
    borderWidth: 1,
    borderColor: "rgba(255,255,255,0.12)",
    alignItems: "center",
  },
  closeBtnText: {
    fontSize: 15,
    fontWeight: "700",
    color: "rgba(255,255,255,0.88)",
  },
});
