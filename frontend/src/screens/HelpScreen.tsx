import { View, Text, Pressable, StyleSheet, ScrollView } from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import { Ionicons } from "@expo/vector-icons";
import { useSettings } from "../context/SettingsContext";
import { t, type TKey } from "../modules/i18n";
import TopBar from "../components/TopBar";
import Group, { Row } from "../components/Group";
import { useResponsive } from "../modules/responsive";
import BlueBackdrop, { useWaveSpace } from "../components/BlueBackdrop";

interface Props {
  onBack: () => void;
  onOpenTalk: (text?: string) => void;
}

const STEPS: { icon: keyof typeof Ionicons.glyphMap; title: TKey; body: TKey; tint: string; bg: string }[] = [
  { icon: "mic-outline", title: "hpStep1Title", body: "hpStep1Body", tint: "#16a34a", bg: "#dcf7e6" },
  { icon: "chatbubble-outline", title: "hpStep2Title", body: "hpStep2Body", tint: "#1565d8", bg: "#e2eefd" },
  { icon: "add-circle-outline", title: "hpStep3Title", body: "hpStep3Body", tint: "#d97706", bg: "#fdf1d6" },
  { icon: "image-outline", title: "hpStep4Title", body: "hpStep4Body", tint: "#e11d48", bg: "#fde4ea" },
];

const EXAMPLE_KEYS: TKey[] = ["spExample1", "spExample2", "spExample3", "spExample4", "spExample5"];

export default function HelpScreen({ onBack, onOpenTalk }: Props) {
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
          <TopBar title={tt("hpTitle")} onBack={onBack} />
        </View>
        <ScrollView contentContainerStyle={[styles.pad, styles.body, isTablet && styles.pageTablet, { paddingBottom: waveSpace }]} showsVerticalScrollIndicator={false}>
          <Group icon="sparkles-outline" title={tt("hpSub")}>
            {STEPS.map((s, i) => (
              <View key={s.title} style={styles.step}>
                <View style={[styles.stepIcon, { backgroundColor: s.bg }]}>
                  <Ionicons name={s.icon} size={20} color={s.tint} />
                </View>
                <View style={{ flex: 1 }}>
                  <Text style={styles.stepTitle}>
                    {i + 1}. {tt(s.title)}
                  </Text>
                  <Text style={styles.stepBody}>{tt(s.body)}</Text>
                </View>
              </View>
            ))}
          </Group>

          <Group icon="phone-portrait-outline" title={tt("hpWorksWith")}>
            <Text style={styles.text}>{tt("hpWorksWithBody")}</Text>
          </Group>

          <Group icon="wifi-outline" title={tt("hpNeedsTitle")}>
            <Text style={styles.text}>{tt("hpNeedsBody")}</Text>
          </Group>

          <Group icon="chatbubbles-outline" title={tt("spTrySentence")}>
            {EXAMPLE_KEYS.map((k) => (
              <Row key={k} icon="chatbubble-ellipses-outline" label={tt(k)} chevron onPress={() => onOpenTalk(tt(k))} />
            ))}
          </Group>

          <Pressable onPress={() => onOpenTalk()} style={({ pressed }) => [styles.start, pressed && { opacity: 0.9 }]}>
            <Ionicons name="mic" size={20} color="white" />
            <Text style={styles.startText}>{tt("hmHeroBtn")}</Text>
          </Pressable>
        </ScrollView>
      </SafeAreaView>
    </View>
  );
}

const styles = StyleSheet.create({
  pad: { paddingHorizontal: 20 },
  pageTablet: { maxWidth: 840, alignSelf: "center", width: "100%", paddingHorizontal: 28 },
  body: { paddingBottom: 40 },
  step: { flexDirection: "row", alignItems: "flex-start", gap: 14, paddingVertical: 12, paddingHorizontal: 16 },
  stepIcon: { width: 46, height: 46, borderRadius: 23, alignItems: "center", justifyContent: "center" },
  stepTitle: { fontSize: 16.5, fontWeight: "800", color: "#0b3a82" },
  stepBody: { fontSize: 14, color: "#4a5b78", lineHeight: 21, marginTop: 3 },
  text: { fontSize: 14.5, color: "#4a5b78", lineHeight: 22, paddingHorizontal: 16, paddingBottom: 12 },
  start: {
    marginTop: 24,
    flexDirection: "row",
    gap: 10,
    alignItems: "center",
    justifyContent: "center",
    backgroundColor: "#1565d8",
    borderRadius: 30,
    paddingVertical: 16,
    shadowColor: "#1565d8",
    shadowOpacity: 0.25,
    shadowRadius: 12,
    shadowOffset: { width: 0, height: 5 },
    elevation: 4,
  },
  startText: { color: "white", fontSize: 16.5, fontWeight: "800" },
});
