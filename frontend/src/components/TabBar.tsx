import { View, Text, Pressable, StyleSheet } from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { Ionicons } from "@expo/vector-icons";
import { useSettings } from "../context/SettingsContext";
import { t, type TKey } from "../modules/i18n";
import { colors } from "../theme";
import { useResponsive } from "../modules/responsive";

export type Tab = "home" | "talk" | "progress";

interface TabBarProps {
  active: Tab;
  onChange: (tab: Tab) => void;
}

const TABS: { key: Tab; icon: keyof typeof Ionicons.glyphMap; iconOn: keyof typeof Ionicons.glyphMap; label: TKey }[] = [
  { key: "home", icon: "home-outline", iconOn: "home", label: "tabHome" },
  { key: "talk", icon: "mic-outline", iconOn: "mic", label: "tabTalk" },
  { key: "progress", icon: "trending-up-outline", iconOn: "trending-up", label: "tabProgress" },
];

export default function TabBar({ active, onChange }: TabBarProps) {
  const { settings } = useSettings();
  const insets = useSafeAreaInsets();
  const { isTablet } = useResponsive();

  return (
    <View style={[
      styles.bar,
      isTablet && styles.barTablet,
      { paddingBottom: Math.max(insets.bottom, isTablet ? 12 : 8) },
    ]}>
      <View style={[styles.inner, isTablet && styles.innerTablet]}>
        {TABS.map((tab) => {
          const on = active === tab.key;
          const tint = on ? colors.forest : colors.textLight;
          return (
            <Pressable
              key={tab.key}
              onPress={() => onChange(tab.key)}
              style={styles.touchTarget}
              accessibilityRole="tab"
              accessibilityState={{ selected: on }}
            >
              <View style={[styles.item, on && styles.itemActive]}>
                <Ionicons name={on ? tab.iconOn : tab.icon} size={isTablet ? 24 : 21} color={tint} />
                <Text style={[styles.label, isTablet && styles.labelTablet, { color: tint, fontWeight: on ? "700" : "500" }]} numberOfLines={1}>
                  {t(tab.label, settings.language)}
                </Text>
              </View>
            </Pressable>
          );
        })}
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  bar: { backgroundColor: colors.card, borderTopWidth: 1, borderTopColor: colors.border, paddingTop: 8, width: "100%" },
  barTablet: { backgroundColor: colors.bg, borderTopWidth: 0, paddingHorizontal: 16, paddingTop: 8 },
  inner: { flexDirection: "row", width: "100%" },
  innerTablet: {
    width: "100%",
    maxWidth: 720,
    alignSelf: "center",
    backgroundColor: colors.card,
    borderWidth: 1,
    borderColor: colors.border,
    borderRadius: 20,
    padding: 7,
    gap: 6,
    shadowColor: "#173A2F",
    shadowOffset: { width: 0, height: 3 },
    shadowOpacity: 0.07,
    shadowRadius: 9,
    elevation: 3,
  },
  touchTarget: { flex: 1, alignItems: "center", justifyContent: "center" },
  item: {
    width: "100%",
    minHeight: 48,
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    gap: 8,
    borderRadius: 14,
    paddingHorizontal: 8,
  },
  labelTablet: { fontSize: 14 },
  itemActive: { backgroundColor: colors.forestLight },
  label: { fontSize: 12, letterSpacing: 0.1 },
});
