import "react-native-gesture-handler";
import React, { useCallback, useMemo, useRef, useState } from "react";
import { View, Text, StyleSheet } from "react-native";
import { GestureHandlerRootView } from "react-native-gesture-handler";
import { SafeAreaProvider, useSafeAreaInsets } from "react-native-safe-area-context";
import { StatusBar } from "expo-status-bar";
import * as Haptics from "expo-haptics";
import MapView, { type Region } from "react-native-maps";
import BottomSheet, { BottomSheetScrollView } from "@gorhom/bottom-sheet";

import { MapBackground } from "./src/components/MapBackground";
import { ChatBar } from "./src/components/ChatBar";
import { VerdictView } from "./src/components/VerdictView";
import { ClaimPill } from "./src/components/ClaimPill";
import { ClaimDetailModal } from "./src/components/ClaimDetailModal";
import { seedClaims } from "./src/lib/seed";
import { analyzeClaim } from "./src/lib/ai";
import { MAP_DEFAULTS } from "./src/lib/config";
import type { Claim } from "./src/lib/types";

const INITIAL_REGION: Region = {
  latitude: MAP_DEFAULTS.lat,
  longitude: MAP_DEFAULTS.lng,
  latitudeDelta: 0.085,
  longitudeDelta: 0.085,
};

function Inner() {
  const insets = useSafeAreaInsets();
  const [claims, setClaims] = useState<Claim[]>(() => seedClaims());
  const [selectedId, setSelectedId] = useState<string | null>(null);
  const [modalVisible, setModalVisible] = useState(false);
  const [modalClaim, setModalClaim] = useState<Claim | null>(null);
  const [analyzing, setAnalyzing] = useState(false);
  const [pendingText, setPendingText] = useState("");
  const [sheetIndex, setSheetIndex] = useState(0);

  const sheetRef = useRef<BottomSheet>(null);
  const mapRef = useRef<MapView>(null);

  // Snap points:
  //   0 → chatbar only (~13% — just enough for grab + input pill)
  //   1 → browse pills (~48%)
  //   2 → full verdict (~93%)
  const snapPoints = useMemo(() => ["15%", "50%", "93%"], []);

  const activeClaim = useMemo(
    () => claims.find((c) => c.id === selectedId) ?? null,
    [claims, selectedId],
  );

  const flyTo = useCallback((lat: number, lng: number) => {
    mapRef.current?.animateToRegion(
      { latitude: lat, longitude: lng, latitudeDelta: 0.028, longitudeDelta: 0.028 },
      580,
    );
  }, []);

  // Tap a map pin → show in modal
  const selectClaim = useCallback(
    (id: string) => {
      const c = claims.find((x) => x.id === id);
      if (c) {
        setSelectedId(id);
        setModalClaim(c);
        setModalVisible(true);
        flyTo(c.lat, c.lng);
      }
    },
    [claims, flyTo],
  );

  // Tap a pill → open modal
  const openClaimModal = useCallback(
    (id: string) => {
      const c = claims.find((x) => x.id === id);
      if (c) {
        setSelectedId(id);
        setModalClaim(c);
        setModalVisible(true);
      }
    },
    [claims],
  );

  // Upvote a claim
  const handleUpvote = useCallback((id: string) => {
    setClaims((prev) =>
      prev.map((c) => (c.id === id ? { ...c, upvotes: c.upvotes + 1 } : c)),
    );
  }, []);

  // Delete a claim
  const handleDelete = useCallback((id: string) => {
    Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success);
    setClaims((prev) => prev.filter((c) => c.id !== id));
    if (selectedId === id) {
      setSelectedId(null);
      setModalVisible(false);
      setModalClaim(null);
    }
  }, [selectedId]);

  const submitClaim = useCallback(
    async (text: string) => {
      setPendingText(text);
      setSelectedId(null);
      setAnalyzing(true);
      sheetRef.current?.snapToIndex(2);

      const lat = MAP_DEFAULTS.lat + (Math.random() - 0.5) * 0.03;
      const lng = MAP_DEFAULTS.lng + (Math.random() - 0.5) * 0.03;
      flyTo(lat, lng);

      const verdict = await analyzeClaim({
        text,
        place: MAP_DEFAULTS.place,
        neighborhood: "Your area",
        zip: MAP_DEFAULTS.zip,
      });

      const claim: Claim = {
        id: `clm_${Date.now().toString(36)}`,
        text,
        lat,
        lng,
        zip: MAP_DEFAULTS.zip,
        place: MAP_DEFAULTS.place,
        neighborhood: "Your area",
        submittedAt: new Date().toISOString(),
        sessionId: "local",
        upvotes: 0,
        status: verdict.label,
        verdict,
      };

      setClaims((prev) => [claim, ...prev]);
      setSelectedId(claim.id);
      setAnalyzing(false);

      // Success notification haptic
      Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success);
    },
    [flyTo],
  );

  const handleSheetChange = useCallback((index: number) => {
    setSheetIndex(index);
    if (index === 0) {
      // Fully collapsed — clear selection
      Haptics.selectionAsync();
      setSelectedId(null);
      setAnalyzing(false);
    }
  }, []);

  return (
    <View style={st.root}>
      <MapBackground
        ref={mapRef}
        claims={claims}
        selectedId={selectedId}
        initialRegion={INITIAL_REGION}
        onSelect={selectClaim}
        onPressMap={() => {
          setSelectedId(null);
          sheetRef.current?.snapToIndex(0);
        }}
      />

      <BottomSheet
        ref={sheetRef}
        snapPoints={snapPoints}
        index={0}
        onChange={handleSheetChange}
        enablePanDownToClose={false}
        backgroundStyle={{ backgroundColor: "rgba(8,8,16,0.95)" }}
        handleIndicatorStyle={{ backgroundColor: "rgba(255,255,255,0.3)" }}
      >
        <BottomSheetScrollView contentContainerStyle={{ paddingBottom: 24 }}>
          <ChatBar
            onSubmit={submitClaim}
            analyzing={analyzing}
            activeClaim={activeClaim}
            onFocus={() => sheetRef.current?.snapToIndex(2)}
          />
          {analyzing ? (
            <VerdictView claim={null} analyzing={true} pendingText={pendingText} />
          ) : sheetIndex === 2 && activeClaim ? (
            <VerdictView claim={activeClaim} analyzing={false} pendingText="" />
          ) : (
            /* Pill list — always visible and scrollable, selected pill appears first */
            <>
              <Text style={st.listHeader}>
                {claims.length} signal{claims.length !== 1 ? "s" : ""} nearby
              </Text>
              {[...claims]
                .sort((a, b) => {
                  // Selected claim appears first for convenience
                  if (a.id === selectedId) return -1;
                  if (b.id === selectedId) return 1;
                  // Then sort by upvotes and recency
                  if (b.upvotes !== a.upvotes) return b.upvotes - a.upvotes;
                  return new Date(b.submittedAt).getTime() - new Date(a.submittedAt).getTime();
                })
                .map((claim) => (
                  <ClaimPill
                    key={claim.id}
                    claim={claim}
                    selected={selectedId === claim.id}
                    onPress={() => openClaimModal(claim.id)}
                    onUpvote={handleUpvote}
                  />
                ))}
              <View style={{ height: 40 }} />
            </>
          )}
        </BottomSheetScrollView>
      </BottomSheet>

      <ClaimDetailModal
        claim={modalClaim}
        visible={modalVisible}
        onClose={() => {
          setModalVisible(false);
          setModalClaim(null);
        }}
        onDelete={handleDelete}
      />

      <StatusBar style="light" />
    </View>
  );
}

export default function App() {
  return (
    <GestureHandlerRootView style={{ flex: 1 }}>
      <SafeAreaProvider>
        <Inner />
      </SafeAreaProvider>
    </GestureHandlerRootView>
  );
}

const st = StyleSheet.create({
  root: { flex: 1, backgroundColor: "#0e0e18" },
  listHeader: {
    fontSize: 11,
    fontWeight: "800",
    letterSpacing: 1.2,
    color: "rgba(255,255,255,0.3)",
    textTransform: "uppercase",
    paddingHorizontal: 20,
    paddingBottom: 12,
    paddingTop: 4,
  },
});
