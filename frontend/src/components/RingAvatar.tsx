import { View, Text, StyleSheet } from "react-native";
import ProfileAvatar from "./ProfileAvatar";

/** The active child's photo (or avatar emoji) in a blue ring, with a green "here" dot. */
export default function RingAvatar({ uri, emoji, size = 40 }: { uri?: string; emoji?: string; size?: number }) {
  const ring = size + 6;
  return (
    <View style={[styles.ring, { width: ring, height: ring, borderRadius: ring / 2 }]}>
      {/* Child photo / emoji hidden for now — show person icon only
      {uri ? (
        <ProfileAvatar uri={uri} size={size} />
      ) : (
        <View style={[styles.emoji, { width: size, height: size, borderRadius: size / 2 }]}>
          <Text style={{ fontSize: size * 0.52 }}>{emoji ?? "🌱"}</Text>
        </View>
      )}
      */}
      <ProfileAvatar size={size} borderWidth={0} />
      <View style={[styles.dot, { width: size * 0.3, height: size * 0.3, borderRadius: size * 0.15 }]} />
    </View>
  );
}

const styles = StyleSheet.create({
  ring: { borderWidth: 2, borderColor: "#1565d8", alignItems: "center", justifyContent: "center" },
  emoji: { backgroundColor: "#e2eefd", alignItems: "center", justifyContent: "center" },
  dot: { position: "absolute", right: -1, bottom: -1, backgroundColor: "#22c55e", borderWidth: 2, borderColor: "white" },
});
