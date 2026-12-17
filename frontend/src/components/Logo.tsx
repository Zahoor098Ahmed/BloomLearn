import { Image, View } from "react-native";

interface LogoProps {
  size?: number;
  /** "mark" = the symbol only (small spots, always readable); "full" = with the BloomLearn name */
  variant?: "mark" | "full";
}

/**
 * The BloomLearn logo (same artwork as the app icon). Small spots show the
 * symbol on its own so it stays sharp; big spots (welcome, 150px+) show the
 * full logo with the name.
 */
export default function Logo({ size = 88, variant }: LogoProps) {
  const full = (variant ?? (size >= 150 ? "full" : "mark")) === "full";
  const src = full ? require("../../assets/logo.png") : require("../../assets/logo-mark.png");
  return (
    <View style={{ width: size, height: size, borderRadius: size * 0.215, backgroundColor: "#ffffff", overflow: "hidden" }}>
      <Image source={src} style={{ width: size, height: size }} resizeMode="contain" accessibilityLabel="BloomLearn" />
    </View>
  );
}
