import { View, Image, StyleSheet } from "react-native";
import Svg, { Defs, LinearGradient, Path, Stop } from "react-native-svg";
import { HERB_PIC } from "./chapterPic";

/**
 * The light blue page behind the sign-in and setup screens: soft blue-green
 * waves along the bottom and a sprig of leaves in two corners. Purely
 * decorative; it sits behind the content and takes no touches.
 */
export default function BlueBackdrop({ leaves = true }: { leaves?: boolean }) {
  return (
    // clipped to the screen: a leaf leaning past the edge must not make the page scroll sideways
    <View pointerEvents="none" style={[StyleSheet.absoluteFill, { overflow: "hidden" }]}>
      <Svg style={StyleSheet.absoluteFill} preserveAspectRatio="none" viewBox="0 0 100 100">
        <Defs>
          <LinearGradient id="bdWave" x1="0" y1="0" x2="1" y2="0">
            <Stop offset="0" stopColor="#2ecc9a" />
            <Stop offset="0.5" stopColor="#38bdf8" />
            <Stop offset="1" stopColor="#1565d8" />
          </LinearGradient>
          <LinearGradient id="bdWave2" x1="0" y1="0" x2="1" y2="0">
            <Stop offset="0" stopColor="#1565d8" />
            <Stop offset="1" stopColor="#2ecc9a" />
          </LinearGradient>
        </Defs>
        <Path d="M0 0 L100 0 L100 6 C 78 12, 60 1, 38 7 C 20 12, 8 4, 0 8 Z" fill="#ffffff" opacity="0.55" />
        <Path d="M0 90 C 18 84, 34 94, 52 90 C 70 86, 84 92, 100 86 L100 100 L0 100 Z" fill="url(#bdWave)" opacity="0.55" />
        <Path d="M0 95 C 22 90, 40 98, 62 94 C 80 91, 90 96, 100 93 L100 100 L0 100 Z" fill="url(#bdWave2)" opacity="0.75" />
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
