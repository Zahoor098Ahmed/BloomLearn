import { useId } from "react";
import { View, Image, StyleSheet, useWindowDimensions } from "react-native";
import Svg, { Defs, LinearGradient, Path, Rect, Stop } from "react-native-svg";
import { HERB_PIC } from "./chapterPic";

/**
 * The light blue page behind the sign-in and setup screens: soft blue-green
 * waves along the bottom and a sprig of leaves in two corners. Purely
 * decorative; it sits behind the content and takes no touches.
 */
export default function BlueBackdrop({ leaves = true }: { leaves?: boolean }) {
  // each copy needs its own gradient ids: on the web a page hidden behind another
  // would otherwise own "the" gradient and the waves here would paint nothing
  const uid = useId().replace(/[^a-zA-Z0-9]/g, "");
  const id = (name: string) => `${name}${uid}`;
  return (
    // clipped to the screen: a leaf leaning past the edge must not make the page scroll sideways
    <View pointerEvents="none" style={[StyleSheet.absoluteFill, { overflow: "hidden" }]}>
      <Svg style={StyleSheet.absoluteFill} width="100%" height="100%" preserveAspectRatio="none" viewBox="0 0 100 100">
        <Defs>
          <LinearGradient id={id("bdPage")} x1="0" y1="0" x2="0" y2="1">
            <Stop offset="0" stopColor="#f7faff" />
            <Stop offset="0.55" stopColor="#e9f1fc" />
            <Stop offset="1" stopColor="#dceafb" />
          </LinearGradient>
          <LinearGradient id={id("bdWave")} x1="0" y1="0" x2="1" y2="0">
            <Stop offset="0" stopColor="#2ecc9a" />
            <Stop offset="0.5" stopColor="#38bdf8" />
            <Stop offset="1" stopColor="#1565d8" />
          </LinearGradient>
          <LinearGradient id={id("bdWave2")} x1="0" y1="0" x2="1" y2="0">
            <Stop offset="0" stopColor="#1565d8" />
            <Stop offset="1" stopColor="#2ecc9a" />
          </LinearGradient>
        </Defs>
        <Rect x="0" y="0" width="100" height="100" fill={`url(#${id("bdPage")})`} />
        {/* soft light-blue swirls through the middle so the page never looks flat */}
        <Path d="M0 30 C 25 22, 45 38, 70 30 C 85 25, 95 28, 100 26 L100 40 C 80 44, 62 34, 40 42 C 22 48, 10 40, 0 44 Z" fill="#cfe2fa" opacity="0.45" />
        <Path d="M0 58 C 20 52, 42 64, 64 58 C 82 53, 92 58, 100 55 L100 66 C 80 70, 60 62, 38 68 C 20 72, 8 66, 0 70 Z" fill="#c3ecdf" opacity="0.35" />
        <Path d="M0 0 L100 0 L100 6 C 78 12, 60 1, 38 7 C 20 12, 8 4, 0 8 Z" fill="#ffffff" opacity="0.55" />
        <Path d="M0 90 C 18 84, 34 94, 52 90 C 70 86, 84 92, 100 86 L100 100 L0 100 Z" fill={`url(#${id("bdWave")})`} opacity="0.55" />
        <Path d="M0 95 C 22 90, 40 98, 62 94 C 80 91, 90 96, 100 93 L100 100 L0 100 Z" fill={`url(#${id("bdWave2")})`} opacity="0.75" />
      </Svg>
      {leaves && (
        <>
          <Image source={HERB_PIC} style={styles.leafTop} resizeMode="contain" />
          <Image source={HERB_PIC} style={styles.leafBottom} resizeMode="contain" />
        </>
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  leafTop: { position: "absolute", top: 40, right: -22, width: 96, height: 96, transform: [{ rotate: "-25deg" }], opacity: 0.9 },
  leafBottom: { position: "absolute", bottom: 26, right: 4, width: 110, height: 110, transform: [{ rotate: "12deg" }], opacity: 0.95 },
});

/**
 * Room to leave at the end of a scrolling page so its last line stops above the
 * coloured waves (they fill about the bottom seventh of the screen).
 */
export function useWaveSpace(): number {
  const { height } = useWindowDimensions();
  return Math.round(height * 0.15) + 12;
}
