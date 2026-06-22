import React, { useRef, useState } from "react";
import {
  View,
  Text,
  TextInput,
  StyleSheet,
  TouchableOpacity,
  ActivityIndicator,
  Animated,
} from "react-native";
import * as Haptics from "expo-haptics";
import type { Claim } from "../lib/types";
import { statusOf } from "../lib/verdict";

export function ChatBar({
  onSubmit,
  analyzing,
  activeClaim,
  onFocus,
}: {
  onSubmit: (text: string) => void;
  analyzing: boolean;
  activeClaim: Claim | null;
  onFocus: () => void;
}) {
  const [text, setText] = useState("");
  const canSend = text.trim().length > 0 && !analyzing;
  const s = activeClaim ? statusOf(activeClaim.status) : null;
  const btnScale = useRef(new Animated.Value(1)).current;

  const handleSendPressIn = () => {
    if (!canSend) return;
    Animated.spring(btnScale, { toValue: 0.88, useNativeDriver: true, speed: 60, bounciness: 0 }).start();
  };

  const handleSendPressOut = () => {
    Animated.spring(btnScale, { toValue: 1, useNativeDriver: true, speed: 30, bounciness: 16 }).start();
  };

  const submit = () => {
    if (!canSend) return;
    Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Heavy);
    onSubmit(text.trim());
    setText("");
  };

  return (
    <View style={st.wrap}>
      <View style={st.grab} />

      {activeClaim && s && (
        <View style={st.statusRow}>
          <View style={[st.statusDot, { backgroundColor: s.hex }]} />
          <Text style={[st.statusLabel, { color: s.hex }]}>{s.label}</Text>
          <Text style={st.statusMeaning} numberOfLines={1}>{s.meaning}</Text>
        </View>
      )}

      <View style={st.pill}>
        <TextInput
          style={st.input}
          value={text}
          onChangeText={setText}
          onFocus={onFocus}
          placeholder="What did you hear?  Where?  When?"
          placeholderTextColor="rgba(255,255,255,0.3)"
          multiline
          returnKeyType="send"
          blurOnSubmit
          onSubmitEditing={submit}
          keyboardAppearance="dark"
        />
        <TouchableOpacity
          activeOpacity={1}
          disabled={!canSend}
          onPress={submit}
          onPressIn={handleSendPressIn}
          onPressOut={handleSendPressOut}
        >
          <Animated.View
            style={[
              st.btn,
              canSend ? st.btnOn : st.btnOff,
              { transform: [{ scale: btnScale }] },
            ]}
          >
            {analyzing ? (
              <ActivityIndicator color="#fff" size="small" />
            ) : (
              <Text style={[st.arrow, canSend && st.arrowActive]}>↑</Text>
            )}
          </Animated.View>
        </TouchableOpacity>
      </View>

      <Text style={st.hint}>Type a rumor, tap a pin, or swipe up</Text>
    </View>
  );
}

const st = StyleSheet.create({
  wrap: { paddingHorizontal: 16, paddingTop: 10, paddingBottom: 14 },
  grab: {
    alignSelf: "center", width: 36, height: 5, borderRadius: 3,
    backgroundColor: "rgba(255,255,255,0.22)", marginBottom: 14,
  },
  statusRow: {
    flexDirection: "row", alignItems: "center", gap: 8,
    marginBottom: 12, paddingHorizontal: 4,
  },
  statusDot: { width: 8, height: 8, borderRadius: 4 },
  statusLabel: { fontSize: 13, fontWeight: "800" },
  statusMeaning: { fontSize: 12, color: "rgba(255,255,255,0.45)", flex: 1 },
  pill: {
    flexDirection: "row", alignItems: "flex-end", gap: 8,
    backgroundColor: "rgba(255,255,255,0.08)",
    borderRadius: 22, borderWidth: 1,
    borderColor: "rgba(255,255,255,0.14)",
    paddingLeft: 16, paddingRight: 6, paddingVertical: 6,
  },
  input: {
    flex: 1, fontSize: 16, color: "#ffffff",
    paddingVertical: 8, maxHeight: 90,
  },
  btn: {
    width: 38, height: 38, borderRadius: 19,
    alignItems: "center", justifyContent: "center",
  },
  btnOn: { backgroundColor: "rgba(255,255,255,0.9)" },
  btnOff: { backgroundColor: "rgba(255,255,255,0.12)" },
  arrow: { color: "rgba(255,255,255,0.4)", fontSize: 20, fontWeight: "800", marginTop: -2 },
  arrowActive: { color: "#14141e" },
  hint: {
    textAlign: "center",
    fontSize: 12,
    lineHeight: 18,
    color: "rgba(255,255,255,0.28)",
    marginTop: 10,
    paddingHorizontal: 12,
  },
});
