import React from "react";
import { View, StyleSheet } from "react-native";
import MapView, { Marker, PROVIDER_DEFAULT, type Region } from "react-native-maps";
import type { Claim } from "../lib/types";
import { statusOf } from "../lib/verdict";

// Pin sizes are kept minimal and fixed so react-native-maps can snapshot them
// accurately. No shadows (they expand the layout frame) and no oversized wrappers —
// both cause the anchor point to drift when the map zooms.
// Larger visual for easier tapping on physical devices
function Pin({ claim, selected }: { claim: Claim; selected: boolean }) {
  const s = statusOf(claim.status);
  // Increased sizes for better tap targets on real devices (44pt minimum iOS guideline)
  const dot = selected ? 26 : 20;
  const halo = dot * 2.6;
  const wrap = selected ? halo : dot + 8;

  return (
    <View style={{ width: wrap, height: wrap, alignItems: "center", justifyContent: "center" }}>
      {selected && (
        <View
          style={{
            position: "absolute",
            width: halo,
            height: halo,
            borderRadius: halo / 2,
            backgroundColor: s.glow,
          }}
        />
      )}
      <View
        style={{
          width: dot,
          height: dot,
          borderRadius: dot / 2,
          backgroundColor: s.hex,
          borderWidth: 3,
          borderColor: "#ffffff",
        }}
      />
    </View>
  );
}

export const MapBackground = React.forwardRef<
  MapView,
  {
    claims: Claim[];
    selectedId: string | null;
    initialRegion: Region;
    onSelect: (id: string) => void;
    onPressMap: () => void;
  }
>(function MapBackground({ claims, selectedId, initialRegion, onSelect, onPressMap }, ref) {
  return (
    <MapView
      ref={ref}
      style={StyleSheet.absoluteFill}
      provider={PROVIDER_DEFAULT}
      initialRegion={initialRegion}
      showsPointsOfInterests={false}
      showsCompass={false}
      rotateEnabled={false}
      pitchEnabled={false}
      onPress={onPressMap}
      // Enable all map interactions
      scrollEnabled={true}
      zoomEnabled={true}
      // Performance optimizations
      loadingEnabled={false}
      cacheEnabled={true}
      moveOnMarkerPress={false}
    >
      {claims.map((claim) => {
        const isSelected = claim.id === selectedId;
        const dot = isSelected ? 26 : 20;
        const halo = dot * 2.6;
        const wrap = isSelected ? halo : dot + 8;
        return (
          <Marker
            key={claim.id}
            coordinate={{ latitude: claim.lat, longitude: claim.lng }}
            onPress={(e) => { e.stopPropagation?.(); onSelect(claim.id); }}
            // Larger hit slop for easier tapping on real devices
            hitSlop={{ top: 12, bottom: 12, left: 12, right: 12 }}
            // tracksViewChanges must be true only while selected so the halo
            // renders; false otherwise so the snapshot stays locked to the coord.
            tracksViewChanges={isSelected}
            anchor={{ x: 0.5, y: 0.5 }}
          >
            <Pin claim={claim} selected={isSelected} />
          </Marker>
        );
      })}
    </MapView>
  );
});
