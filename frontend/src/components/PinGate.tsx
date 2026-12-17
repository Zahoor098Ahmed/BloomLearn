import { useEffect, useState } from "react";
import { View, Text, Pressable, StyleSheet } from "react-native";
import BlueBackdrop from "./BlueBackdrop";
import { SafeAreaView } from "react-native-safe-area-context";
import { Ionicons } from "@expo/vector-icons";
import { loadPasscode, hasPasscode, checkPasscode, setPasscode } from "../modules/passcode";
import { useSettings } from "../context/SettingsContext";
import { t } from "../modules/i18n";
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

  if (!ready) return <View style={{ flex: 1, backgroundColor: P.page }} />;
  if (unlocked) return <>{children}</>;

  const subtitle = needsCreate
    ? firstEntry == null
      ? t("pgCreatePasscodeSub", lang)
      : t("pgConfirmPasscodeSub", lang)
    : t("pgEnterPasscodeSub", lang);
  const errorText = needsCreate ? t("pgPasscodeMismatch", lang) : t("pgWrongPasscode", lang);

  return (
    <View style={{ flex: 1, backgroundColor: P.page , overflow: "hidden" }}>
      <BlueBackdrop />
      <SafeAreaView style={{ flex: 1 }} edges={["top", "bottom"]}>
        {/* app bar: back, and what this lock guards */}
        <View style={styles.bar}>
          <Pressable onPress={onCancel} style={styles.back} hitSlop={10} accessibilityLabel="Back">
            <Ionicons name="chevron-back" size={22} color={P.navy} />
          </Pressable>
          <Text style={styles.barTitle} numberOfLines={1}>
            {resolvedTitle}
          </Text>
          <View style={styles.barLock}>
            <Ionicons name="shield-checkmark" size={18} color={P.blue} />
          </View>
        </View>
        <View style={styles.wrap}>

        <View style={styles.center}>
          <View style={[styles.panel, isTablet && styles.panelTablet]}>
            <View style={styles.lock}>
              <Ionicons name="lock-closed" size={isTablet ? 32 : 28} color="white" />
            </View>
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
                      <Ionicons name="backspace-outline" size={isTablet ? 25 : 22} color={P.mid} />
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
        </View>
      </SafeAreaView>
    </View>
  );
}

// the bright blue look of Home and the lesson screens
const P = { page: "#eef3fa", card: "#ffffff", line: "#e3eaf5", ink: "#0f1f3d", mid: "#5b6b86", navy: "#0b3a82", blue: "#1565d8", red: "#dc2626" };
const shadow = {
  shadowColor: "#0b3a82",
  shadowOpacity: 0.08,
  shadowRadius: 14,
  shadowOffset: { width: 0, height: 5 },
  elevation: 2,
};

const styles = StyleSheet.create({
  wrap: { flex: 1, padding: 16, paddingTop: 20 },
  bar: {
    flexDirection: "row",
    alignItems: "center",
    gap: 12,
    paddingHorizontal: 16,
    paddingVertical: 10,
    backgroundColor: P.card,
    borderBottomLeftRadius: 22,
    borderBottomRightRadius: 22,
    ...shadow,
  },
  barTitle: { flex: 1, textAlign: "center", fontSize: 18, fontWeight: "800", color: P.ink },
  barLock: { width: 40, height: 40, borderRadius: 20, backgroundColor: P.page, alignItems: "center", justifyContent: "center" },
  back: { width: 40, height: 40, alignItems: "center", justifyContent: "center", borderRadius: 20, backgroundColor: P.page },
  center: { flex: 1, alignItems: "center", justifyContent: "center", gap: 10 },
  panel: {
    width: "100%",
    maxWidth: 420,
    alignItems: "center",
    gap: 8,
    paddingVertical: 28,
    paddingHorizontal: 20,
    borderRadius: 28,
    borderWidth: 1,
    borderColor: P.line,
    backgroundColor: P.card,
    ...shadow,
  },
  panelTablet: { maxWidth: 480, paddingVertical: 36, paddingHorizontal: 40 },
  lock: {
    width: 68,
    height: 68,
    borderRadius: 34,
    backgroundColor: P.blue,
    alignItems: "center",
    justifyContent: "center",
    borderWidth: 5,
    borderColor: "#dbe8fb",
  },
  title: { fontSize: 26, fontWeight: "800", color: P.ink, marginTop: 8, letterSpacing: -0.4 },
  titleTablet: { fontSize: 30 },
  sub: { fontSize: 14.5, color: P.mid, textAlign: "center", paddingHorizontal: 12 },
  subTablet: { fontSize: 16 },
  dots: { flexDirection: "row", gap: 16, marginTop: 16, marginBottom: 4 },
  dot: { width: 16, height: 16, borderRadius: 8, borderWidth: 2, borderColor: "#c9d6ea", backgroundColor: "#f4f7fc" },
  dotFull: { backgroundColor: P.blue, borderColor: P.blue },
  dotError: { borderColor: P.red },
  errText: { color: P.red, fontSize: 12.5, fontWeight: "700" },
  pad: { width: 252, flexDirection: "row", flexWrap: "wrap", gap: 14, marginTop: 18, justifyContent: "center" },
  padTablet: { width: 282, gap: 16, marginTop: 22 },
  key: { width: 70, height: 70, alignItems: "center", justifyContent: "center", borderRadius: 35 },
  keyTablet: { width: 78, height: 78, borderRadius: 39 },
  keyNum: { backgroundColor: "#f4f7fc", borderWidth: 1, borderColor: P.line },
  keyText: { fontSize: 26, fontWeight: "800", color: P.navy },
  keyTextTablet: { fontSize: 28 },
});
