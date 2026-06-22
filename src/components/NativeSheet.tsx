import React, { useEffect, useRef, ReactNode, forwardRef, useImperativeHandle } from "react";
import {
  View,
  StyleSheet,
  Animated,
  PanResponder,
  Dimensions,
  Platform,
  ScrollView,
} from "react-native";
import { BlurView } from "expo-blur";
import { LinearGradient } from "expo-linear-gradient";
import * as Haptics from "expo-haptics";

const { height: SCREEN_HEIGHT } = Dimensions.get("window");

interface NativeSheetProps {
  children: ReactNode;
  header: ReactNode;
  snapPoints: string[];
  initialSnap?: number;
  onSnapChange?: (index: number) => void;
}

export interface NativeSheetRef {
  snapToIndex: (index: number) => void;
}

export const NativeSheet = forwardRef<NativeSheetRef, NativeSheetProps>(
  ({ children, header, snapPoints, initialSnap = 0, onSnapChange }, ref) => {
  const snapHeights = snapPoints.map((p) => {
    const pct = parseInt(p);
    return SCREEN_HEIGHT * (1 - pct / 100);
  });

  const translateY = useRef(new Animated.Value(snapHeights[initialSnap])).current;
  const currentSnapIndex = useRef(initialSnap);
  const lastGestureY = useRef(snapHeights[initialSnap]);

  const snapTo = (index: number, animated = true) => {
    const targetY = snapHeights[index];
    if (animated) {
      Haptics.selectionAsync();
      Animated.spring(translateY, {
        toValue: targetY,
        useNativeDriver: true,
        damping: 24,
        stiffness: 220,
        mass: 0.8,
      }).start();
    } else {
      translateY.setValue(targetY);
    }
    currentSnapIndex.current = index;
    onSnapChange?.(index);
  };

  const panResponder = useRef(
    PanResponder.create({
      onStartShouldSetPanResponder: () => true,
      onMoveShouldSetPanResponder: (_, gestureState) => {
        return Math.abs(gestureState.dy) > 5;
      },
      onPanResponderGrant: () => {
        translateY.setOffset(lastGestureY.current);
        translateY.setValue(0);
      },
      onPanResponderMove: (_, gestureState) => {
        translateY.setValue(gestureState.dy);
      },
      onPanResponderRelease: (_, gestureState) => {
        translateY.flattenOffset();
        const currentY = lastGestureY.current + gestureState.dy;
        const velocity = gestureState.vy;

        // Find nearest snap point
        let targetIndex = 0;
        let minDistance = Math.abs(currentY - snapHeights[0]);

        for (let i = 1; i < snapHeights.length; i++) {
          const distance = Math.abs(currentY - snapHeights[i]);
          if (distance < minDistance) {
            minDistance = distance;
            targetIndex = i;
          }
        }

        // Adjust for velocity
        if (velocity > 0.5 && targetIndex < snapHeights.length - 1) {
          targetIndex++;
        } else if (velocity < -0.5 && targetIndex > 0) {
          targetIndex--;
        }

        lastGestureY.current = snapHeights[targetIndex];
        snapTo(targetIndex, true);
      },
    }),
  ).current;

  useEffect(() => {
    snapTo(initialSnap, false);
  }, []);

  // Expose snapTo method to parent via ref
  useImperativeHandle(ref, () => ({
    snapToIndex: (index: number) => snapTo(index, true),
  }));

  return (
    <Animated.View
      style={[
        st.container,
        {
          transform: [{ translateY }],
        },
      ]}
    >
      {/* Glass background */}
      <View style={st.glassClip}>
        <BlurView
          intensity={Platform.OS === "ios" ? 90 : 120}
          tint="dark"
          style={StyleSheet.absoluteFill}
        />
        <View style={[StyleSheet.absoluteFill, { backgroundColor: "rgba(8,8,16,0.55)" }]} />
        <LinearGradient
          colors={["rgba(255,255,255,0.07)", "rgba(255,255,255,0.0)"]}
          locations={[0, 0.4]}
          style={StyleSheet.absoluteFill}
        />
        <View style={st.edge1} />
        <View style={st.edge2} />
      </View>

      {/* Draggable header */}
      <View {...panResponder.panHandlers} style={st.handleArea}>
        {header}
      </View>

      {/* Scrollable content */}
      <ScrollView
        style={st.contentContainer}
        showsVerticalScrollIndicator={false}
        contentContainerStyle={{ paddingTop: 4, paddingBottom: 24 }}
        scrollEventThrottle={16}
      >
        {children}
      </ScrollView>
    </Animated.View>
  );
});

const st = StyleSheet.create({
  container: {
    position: "absolute",
    left: 0,
    right: 0,
    top: 0,
    height: SCREEN_HEIGHT,
    borderTopLeftRadius: 30,
    borderTopRightRadius: 30,
    overflow: "hidden",
  },
  glassClip: {
    ...StyleSheet.absoluteFillObject,
    borderTopLeftRadius: 30,
    borderTopRightRadius: 30,
    overflow: "hidden",
  },
  edge1: {
    position: "absolute",
    top: 0,
    left: 0,
    right: 0,
    height: 1,
    backgroundColor: "rgba(255,255,255,0.18)",
  },
  edge2: {
    position: "absolute",
    top: 1,
    left: 0,
    right: 0,
    height: 1,
    backgroundColor: "rgba(255,255,255,0.06)",
  },
  handleArea: {
    zIndex: 10,
  },
  contentContainer: {
    flex: 1,
  },
});
