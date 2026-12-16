import { useEffect, useState } from "react";
import { View, Text, Pressable, StyleSheet } from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import { Ionicons } from "@expo/vector-icons";
import { loadPasscode, hasPasscode, checkPasscode, setPasscode } from "../modules/passcode";
import { colors, radius } from "../theme";
import { useSettings } from "../context/SettingsContext";
import { t } from "../modules/i18n";
import IconSquare from "./IconSquare";
import { useResponsive } from "../modules/responsive";

/**
 * Blocks its children until the 4-digit parent passcode is entered. A child
 * must never be able to just walk into a parent/doctor/admin area — so if no
 * passcode exists yet, this makes the parent CREATE one (enter twice to
 * confirm) before letting them through, instead of the previous behavior of
 * silently unlocking when none was set.
 */
export default function PinGate({
  children,
  onCancel,
  onUnlock,
  title,
}: {
  children: React.ReactNode;
  onCancel: () => void;
  /** Called once the right passcode is entered. */
  onUnlock?: () => void;
  title?: string;
}) {
  const { settings } = useSettings();
  const { isTablet } = useResponsive();
  const lang = settings.language;
  const resolvedTitle = title ?? t("pgDefaultTitle", lang);
  const [ready, setReady] = useState(false);
  const [unlocked, setUnlocked] = useState(false);
  const [needsCreate, setNeedsCreate] = useState(false);
  const [firstEntry, setFirstEntry] = useState<string | null>(null);
  const [entry, setEntry] = useState("");
  const [error, setError] = useState(false);

  useEffect(() => {
    loadPasscode().then(() => {
      setReady(true);
      setNeedsCreate(!hasPasscode());
    });
  }, []);

  function press(d: string) {
    setError(false);
    const next = (entry + d).slice(0, 4);
    setEntry(next);
    if (next.length !== 4) return;

    if (needsCreate) {
      setTimeout(() => {
        if (firstEntry == null) {
          // first pass — remember it, ask for confirmation
          setFirstEntry(next);
          setEntry("");
        } else if (next === firstEntry) {
          setPasscode(next).then(() => {
            setNeedsCreate(false);
            setFirstEntry(null);
            setEntry("");
            setUnlocked(true);
            onUnlock?.();
          });
        } else {
          setError(true);
          setFirstEntry(null);
          setEntry("");
        }
      }, 120);
      return;
    }

    setTimeout(() => {
      if (checkPasscode(next)) {
        setUnlocked(true);
        onUnlock?.();
      } else {
        setError(true);
        setEntry("");
      }
    }, 120);
  }

  if (!ready) return <View style={{ flex: 1, backgroundColor: colors.bg }} />;
  if (unlocked) return <>{children}</>;

  const subtitle = needsCreate
    ? firstEntry == null
      ? t("pgCreatePasscodeSub", lang)
      : t("pgConfirmPasscodeSub", lang)
    : t("pgEnterPasscodeSub", lang);
  const errorText = needsCreate ? t("pgPasscodeMismatch", lang) : t("pgWrongPasscode", lang);

  return (
    <View style={{ flex: 1, backgroundColor: colors.bg }}>
      <SafeAreaView style={styles.wrap} edges={["top", "bottom"]}>
        <Pressable onPress={onCancel} style={[styles.back, isTablet && styles.backTablet]} hitSlop={10}>
          <Ionicons name="arrow-back" size={24} color={colors.textDark} />
        </Pressable>

        <View style={styles.center}>
          <View style={[styles.panel, isTablet && styles.panelTablet]}>
            <IconSquare icon="lock-closed-outline" bg={colors.yellow} size={isTablet ? 72 : 64} />
            <Text style={[styles.title, isTablet && styles.titleTablet]}>{resolvedTitle}</Text>
            <Text style={[styles.sub, isTablet && styles.subTablet]}>{subtitle}</Text>

            <View style={styles.dots}>
              {[0, 1, 2, 3].map((i) => (
                <View key={i} style={[styles.dot, entry.length > i && styles.dotFull, error && styles.dotError]} />
              ))}
            </View>
            {error && <Text style={styles.errText}>{errorText}</Text>}

            <View style={[styles.pad, isTablet && styles.padTablet]}>
              {["1", "2", "3", "4", "5", "6", "7", "8", "9", "", "0", "del"].map((k, i) => {
                if (k === "") return <View key={i} style={[styles.key, isTablet && styles.keyTablet]} />;
                if (k === "del")
                  return (
                    <Pressable key={i} onPress={() => setEntry((e) => e.slice(0, -1))} style={[styles.key, isTablet && styles.keyTablet]}>
                      <Ionicons name="backspace-outline" size={isTablet ? 25 : 22} color={colors.textMid} />
                    </Pressable>
                  );
                return (
                  <Pressable key={i} onPress={() => press(k)} style={[styles.key, styles.keyNum, isTablet && styles.keyTablet]}>
                    <Text style={[styles.keyText, isTablet && styles.keyTextTablet]}>{k}</Text>
                  </Pressable>
                );
              })}
            </View>
          </View>
        </View>
      </SafeAreaView>
    </View>
  );
}

const styles = StyleSheet.create({
  wrap: { flex: 1, padding: 20 },
  back: { width: 40, height: 40, alignItems: "center", justifyContent: "center", borderRadius: 20 },
  backTablet: { width: 48, height: 48, backgroundColor: colors.card, borderWidth: 1, borderColor: colors.border },
  center: { flex: 1, alignItems: "center", justifyContent: "center", gap: 10 },
  panel: { alignItems: "center", gap: 10 },
  panelTablet: {
    width: "100%",
    maxWidth: 500,
    paddingVertical: 34,
    paddingHorizontal: 42,
    borderRadius: 28,
    borderWidth: 1,
    borderColor: colors.border,
    backgroundColor: colors.card,
    shadowColor: "#173A2F",
    shadowOffset: { width: 0, height: 8 },
    shadowOpacity: 0.07,
    shadowRadius: 20,
    elevation: 3,
  },
  title: { fontSize: 28, fontWeight: "800", color: colors.textDark, marginTop: 10, letterSpacing: -0.5 },
  titleTablet: { fontSize: 32 },
  sub: { fontSize: 15, color: colors.textMid, textAlign: "center", paddingHorizontal: 20 },
  subTablet: { fontSize: 16 },
  dots: { flexDirection: "row", gap: 16, marginTop: 18, marginBottom: 6 },
  dot: { width: 14, height: 14, borderRadius: 7, borderWidth: 2, borderColor: colors.border },
  dotFull: { backgroundColor: colors.forest, borderColor: colors.forest },
  dotError: { borderColor: colors.pinkDeep },
  errText: { color: colors.pinkDeep, fontSize: 12, fontWeight: "600" },
  pad: { width: 260, flexDirection: "row", flexWrap: "wrap", gap: 12, marginTop: 20, justifyContent: "center" },
  padTablet: { width: 300, gap: 12, marginTop: 24 },
  key: { width: 76, height: 64, alignItems: "center", justifyContent: "center", borderRadius: radius },
  keyTablet: { width: 92, height: 70, borderRadius: 20 },
  keyNum: { backgroundColor: colors.card, borderWidth: 1, borderColor: colors.border },
  keyText: { fontSize: 24, fontWeight: "700", color: colors.textDark },
  keyTextTablet: { fontSize: 27 },
});
