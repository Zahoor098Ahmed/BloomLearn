import { Pressable, Text, StyleSheet, Platform, Alert } from "react-native";
import { Ionicons } from "@expo/vector-icons";
import { useSettings } from "../context/SettingsContext";
import { applyLanguageDirection, setPageDirection, t } from "../modules/i18n";
import type { LanguageCode } from "../types";

/**
 * One header button that switches the whole app between English and Arabic.
 * It shows the language you would switch to: "العربية" while the app is in
 * English, "English" while it is in Arabic. `compact` (a phone header) shows a
 * short label ("ع" / "EN") so the title keeps its room.
 */
export default function LanguageToggle({ compact = false, iconOnly = false }: { compact?: boolean; iconOnly?: boolean }) {
  const { settings, update } = useSettings();
  const next: LanguageCode = settings.language === "ar-SA" ? "en-US" : "ar-SA";

  function toggle() {
    update({ language: next });
    setPageDirection(next);
    if (Platform.OS !== "web" && applyLanguageDirection(next)) {
      Alert.alert(t("stRestartTitle", next), t("stRtlNote", next));
    }
  }

  return (
    <Pressable
      onPress={toggle}
      style={({ pressed }) => [styles.btn, compact && styles.btnCompact, iconOnly && styles.btnIcon, pressed && { opacity: 0.8 }]}
      hitSlop={6}
      accessibilityRole="button"
      accessibilityLabel={next === "ar-SA" ? "Switch to Arabic" : "التبديل إلى الإنجليزية"}
    >
      <Ionicons name="language" size={iconOnly ? 24 : 16} color={NAVY} />
      {!iconOnly && <Text style={styles.text}>{next === "ar-SA" ? (compact ? "ع" : "العربية") : compact ? "EN" : "English"}</Text>}
    </Pressable>
  );
}

// the app bars' blue
const NAVY = "#0b3a82";

const styles = StyleSheet.create({
  btn: {
    flexDirection: "row",
    alignItems: "center",
    gap: 6,
    height: 40,
    paddingHorizontal: 13,
    borderRadius: 20,
    backgroundColor: "#eef3fa",
  },
  btnCompact: { gap: 4, paddingHorizontal: 10, height: 36, borderRadius: 18 },
  btnIcon: { width: 48, height: 48, borderRadius: 24, paddingHorizontal: 0, justifyContent: "center", backgroundColor: "#ffffff" },
  text: { fontSize: 14, fontWeight: "800", color: NAVY },
});
