import { View, Text, StyleSheet, ScrollView } from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import { Ionicons } from "@expo/vector-icons";
import { useSettings } from "../context/SettingsContext";
import { t, type TKey } from "../modules/i18n";
import TopBar from "../components/TopBar";
import { useResponsive } from "../modules/responsive";
import BlueBackdrop, { useWaveSpace } from "../components/BlueBackdrop";

interface Props {
  onBack: () => void;
}

const SECTIONS: { icon: keyof typeof Ionicons.glyphMap; tint: string; bg: string; title: TKey; body: TKey }[] = [
  { icon: "phone-portrait-outline", tint: "#16a34a", bg: "#dcf7e6", title: "pvKeepTitle", body: "pvKeepBody" },
  { icon: "globe-outline", tint: "#1565d8", bg: "#e2eefd", title: "pvSendTitle", body: "pvSendBody" },
  { icon: "ban-outline", tint: "#e11d48", bg: "#fde4ea", title: "pvNeverTitle", body: "pvNeverBody" },
  { icon: "people-outline", tint: "#d97706", bg: "#fdf1d6", title: "pvChildTitle", body: "pvChildBody" },
  { icon: "options-outline", tint: "#7c3aed", bg: "#ede5fd", title: "pvControlTitle", body: "pvControlBody" },
];

export default function PrivacyScreen({ onBack }: Props) {
  const waveSpace = useWaveSpace();
  const { settings } = useSettings();
  const { isTablet } = useResponsive();
  const lang = settings.language;
  const tt = (k: TKey) => t(k, lang);

  return (
    <View style={{ flex: 1, backgroundColor: "#eef3fa", overflow: "hidden" }}>
      <BlueBackdrop />
      <SafeAreaView style={{ flex: 1 }} edges={["top", "bottom"]}>
        <View style={[styles.pad, isTablet && styles.pageTablet]}>
          <TopBar title={tt("stPrivacyPolicy")} onBack={onBack} />
        </View>
        <ScrollView contentContainerStyle={[styles.pad, styles.body, isTablet && styles.pageTablet, { paddingBottom: waveSpace }]} showsVerticalScrollIndicator={false}>
          {/* a bright blue banner: what this page is about */}
          <View style={styles.intro}>
            <View style={styles.introIcon}>
              <Ionicons name="shield-checkmark" size={26} color="#1565d8" />
            </View>
            <Text style={styles.introText}>{tt("pvIntro")}</Text>
          </View>

          {/* one white card per topic */}
          {SECTIONS.map((s) => (
            <View key={s.title} style={styles.card}>
              <View style={styles.cardHead}>
                <View style={[styles.icon, { backgroundColor: s.bg }]}>
                  <Ionicons name={s.icon} size={22} color={s.tint} />
                </View>
                <Text style={styles.rowTitle}>{tt(s.title)}</Text>
              </View>
              <Text style={styles.rowBody}>{tt(s.body)}</Text>
            </View>
          ))}
        </ScrollView>
      </SafeAreaView>
    </View>
  );
}

const styles = StyleSheet.create({
  pad: { paddingHorizontal: 20 },
  pageTablet: { maxWidth: 840, alignSelf: "center", width: "100%", paddingHorizontal: 28 },
  body: { paddingBottom: 40, gap: 14 },
  intro: {
    flexDirection: "row",
    alignItems: "center",
    gap: 14,
    backgroundColor: "#1565d8",
    borderRadius: 24,
    padding: 18,
    marginTop: 8,
    shadowColor: "#1565d8",
    shadowOpacity: 0.25,
    shadowRadius: 14,
    shadowOffset: { width: 0, height: 6 },
    elevation: 4,
  },
  introIcon: { width: 48, height: 48, borderRadius: 24, backgroundColor: "#ffffff", alignItems: "center", justifyContent: "center" },
  introText: { flex: 1, fontSize: 15, lineHeight: 22, fontWeight: "600", color: "#ffffff" },
  card: {
    backgroundColor: "#ffffff",
    borderRadius: 24,
    borderWidth: 1,
    borderColor: "#e3eaf5",
    padding: 18,
    shadowColor: "#0b3a82",
    shadowOpacity: 0.07,
    shadowRadius: 14,
    shadowOffset: { width: 0, height: 5 },
    elevation: 2,
  },
  cardHead: { flexDirection: "row", alignItems: "center", gap: 12, marginBottom: 10 },
  icon: { width: 46, height: 46, borderRadius: 23, alignItems: "center", justifyContent: "center" },
  rowTitle: { flex: 1, fontSize: 17, fontWeight: "800", color: "#0b3a82" },
  rowBody: { fontSize: 14.5, color: "#4a5b78", lineHeight: 22 },
});
