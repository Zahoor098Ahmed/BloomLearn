import type { ReactNode } from "react";
import { View, Text, Pressable, StyleSheet } from "react-native";
import { Ionicons } from "@expo/vector-icons";
import { useSettings } from "../context/SettingsContext";
import { isRTL } from "../modules/i18n";
import LanguageToggle from "./LanguageToggle";
import { useResponsive } from "../modules/responsive";

/** Big round back button with the screen title beside it, and the language button. */
export default function TopBar({ title, onBack, right }: { title: string; onBack?: () => void; right?: ReactNode }) {
  const { settings } = useSettings();
  const { isTablet } = useResponsive();
  return (
    <View style={styles.row}>
      {onBack && (
        <Pressable onPress={onBack} hitSlop={8} style={styles.back} accessibilityRole="button">
          <Ionicons name={isRTL(settings.language) ? "chevron-forward" : "chevron-back"} size={28} color={BLUE} />
        </Pressable>
      )}
      <Text style={styles.title} numberOfLines={1}>
        {title}
      </Text>
      {right}
      <LanguageToggle compact={!isTablet} iconOnly={!isTablet} />
    </View>
  );
}

const NAVY = "#0b3a82";
const BLUE = "#1565d8";

const styles = StyleSheet.create({
  row: { flexDirection: "row", alignItems: "center", gap: 14, paddingVertical: 10 },
  back: {
    width: 54,
    height: 54,
    borderRadius: 27,
    backgroundColor: "#ffffff",
    alignItems: "center",
    justifyContent: "center",
    shadowColor: NAVY,
    shadowOpacity: 0.1,
    shadowRadius: 12,
    shadowOffset: { width: 0, height: 4 },
    elevation: 3,
  },
  title: { flex: 1, fontSize: 30, fontWeight: "900", color: NAVY, letterSpacing: -0.5 },
});
