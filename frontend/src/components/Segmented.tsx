import { View, Text, Pressable, StyleSheet } from "react-native";
import { Ionicons } from "@expo/vector-icons";

/** A row of separate rounded options where exactly one is selected (solid blue). */
export default function Segmented<T extends string | number>({
  options,
  value,
  onChange,
  joined,
}: {
  options: { value: T; label: string; icon?: keyof typeof Ionicons.glyphMap }[];
  value: T;
  onChange: (v: T) => void;
  /** one shared light track with the chosen half in blue (the language switch) */
  joined?: boolean;
}) {
  return (
    <View style={[styles.track, joined && styles.trackJoined]}>
      {options.map((o) => {
        const on = o.value === value;
        return (
          <Pressable key={String(o.value)} onPress={() => onChange(o.value)} style={[styles.item, joined && styles.itemJoined, on && styles.itemOn]} accessibilityState={{ selected: on }}>
            {on && o.icon && <Ionicons name={o.icon} size={18} color="white" />}
            <Text style={[styles.text, on && styles.textOn]} numberOfLines={1}>
              {o.label}
            </Text>
          </Pressable>
        );
      })}
    </View>
  );
}

const styles = StyleSheet.create({
  track: { flexDirection: "row", gap: 8 },
  trackJoined: { gap: 0, backgroundColor: "#eaf2fd", borderRadius: 30, borderWidth: 1.5, borderColor: "#cfe1f8", overflow: "hidden" },
  itemJoined: { borderWidth: 0, borderRadius: 30, backgroundColor: "transparent", paddingVertical: 14 },
  item: {
    flex: 1,
    flexDirection: "row",
    gap: 7,
    justifyContent: "center",
    paddingVertical: 12,
    borderRadius: 22,
    alignItems: "center",
    backgroundColor: "#eef4fd",
    borderWidth: 1.5,
    borderColor: "#cfe1f8",
  },
  itemOn: { backgroundColor: "#1565d8", borderColor: "#1565d8", shadowColor: "#1565d8", shadowOpacity: 0.25, shadowRadius: 8, shadowOffset: { width: 0, height: 3 }, elevation: 3 },
  text: { fontSize: 16, fontWeight: "700", color: "#0b3a82" },
  textOn: { color: "white" },
});
