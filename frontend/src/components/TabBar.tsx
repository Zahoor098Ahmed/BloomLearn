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
      isTablet ? active === "home" && { backgroundColor: HOME_BG } : styles.barPhone,
      { paddingBottom: Math.max(insets.bottom, isTablet ? 12 : 8) },
    ]}>
      <View style={[styles.inner, isTablet ? styles.innerTablet : styles.innerPhone]}>
        {TABS.map((tab) => {
          const on = active === tab.key;
          const tint = on ? "#ffffff" : "#5b6b86";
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

// the page behind the bar on Home (see HomeScreen's own blue look)
const HOME_BG = "#eef3fa";

const styles = StyleSheet.create({
  // a floating white pill; the chosen tab is filled blue
  bar: { backgroundColor: colors.bg, paddingHorizontal: 14, paddingTop: 6, width: "100%" },
  inner: {
    flexDirection: "row",
    width: "100%",
    maxWidth: 520,
    alignSelf: "center",
    backgroundColor: colors.card,
    borderRadius: 24,
    borderWidth: 1,
    borderColor: "#e3eaf5",
    padding: 6,
    gap: 6,
    shadowColor: "#0b3a82",
    shadowOffset: { width: 0, height: 6 },
    shadowOpacity: 0.1,
    shadowRadius: 16,
    elevation: 6,
  },
  innerTablet: { maxWidth: 560 },
  // a phone: a bar from edge to edge at the very bottom, like a native app
  barPhone: { backgroundColor: colors.card, paddingHorizontal: 0, paddingTop: 0, borderTopWidth: 1, borderTopColor: "#e3eaf5" },
  innerPhone: {
    maxWidth: undefined,
    borderRadius: 0,
    borderWidth: 0,
    paddingHorizontal: 10,
    paddingTop: 7,
    paddingBottom: 0,
    shadowOpacity: 0,
    elevation: 0,
  },
  touchTarget: { flex: 1, alignItems: "center", justifyContent: "center" },
  item: {
    width: "100%",
    minHeight: 48,
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    gap: 8,
    borderRadius: 18,
    paddingHorizontal: 8,
  },
  labelTablet: { fontSize: 14 },
  itemActive: { backgroundColor: "#0d4fa8" },
  label: { fontSize: 12, letterSpacing: 0.1 },
});
