import { useEffect, useState } from "react";
import { View, Text, Pressable, StyleSheet, ScrollView, Platform } from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import LanguageToggle from "../components/LanguageToggle";
import { Ionicons } from "@expo/vector-icons";
import { useSettings } from "../context/SettingsContext";
import { t, type TKey, isRTL } from "../modules/i18n";
import { useResponsive } from "../modules/responsive";
import { isAiConfigured } from "../modules/aiImage";
import { nativeSpeechAvailable } from "../modules/voice";
import { getProgress, lessonsDone, type ProgressData } from "../modules/progress";
import { SUBJECT_LIST, GRADES, chaptersFor, chapterCount, lessonCount, label, type SubjectId } from "../modules/curriculum";
import Logo from "../components/Logo";
import ProfileAvatar from "../components/ProfileAvatar";
import { SUBJECT_LOOK } from "../components/subjectLook";
import { colors, type } from "../theme";
import { getActiveProfile, subscribeActiveChild, type ChildProfile } from "../modules/childProfiles";

interface Props {
  onOpenTalk: (text?: string) => void;
  onOpenSubject: (id: SubjectId) => void;
  onOpenSettings: () => void;
  onOpenHelp: () => void;
  onSwitchChild?: () => void;
}

export default function HomeScreen({ onOpenSubject, onOpenSettings, onOpenHelp, onSwitchChild }: Props) {
  const { settings } = useSettings();
  const { isTablet, isLargeTablet } = useResponsive();
  const lang = settings.language;
  const tt = (k: TKey) => t(k, lang);

  const [child, setChild] = useState<ChildProfile | null>(getActiveProfile);
  const [p, setP] = useState<ProgressData | null>(null);

  useEffect(() => {
    const unsub = subscribeActiveChild((active) => {
      setChild(active);
      getProgress().then((d) => setP({ ...d }));
    });
    getProgress().then((d) => setP({ ...d }));
    return unsub;
  }, []);

  const hour = new Date().getHours();
  const baseGreeting = hour < 12 ? tt("hmGoodMorning") : hour < 17 ? tt("hmGoodAfternoon") : tt("hmGoodEvening");
  const greeting = child ? `${baseGreeting}, ${child.name.split(" ")[0]}!` : baseGreeting;

  // Phones need an OpenAI key or the BloomLearn server for voice-to-text.
  const needsVoiceSetup = Platform.OS !== "web" && !isAiConfigured() && !nativeSpeechAvailable();

  return (
    <View style={{ flex: 1, backgroundColor: colors.bg }}>
      <SafeAreaView style={{ flex: 1 }} edges={["top"]}>
        <ScrollView contentContainerStyle={[styles.body, isTablet && styles.bodyTablet]} showsVerticalScrollIndicator={false}>
          {/* Top row */}
          <View style={styles.top}>
            <Logo size={46} />
            <View style={{ flex: 1 }}>
              <Text style={styles.greeting}>{greeting}</Text>
              <Text style={styles.brand}>BloomLearn</Text>
            </View>
            <LanguageToggle />
            <Pressable onPress={onOpenSettings} style={styles.roundBtn} accessibilityLabel={tt("stTitle")}>
              <Ionicons name="settings-outline" size={21} color={colors.textDark} />
            </Pressable>
          </View>

          {/* Active child and prescription summary */}
          {child && (
            <View style={[styles.profileSummary, isLargeTablet && styles.profileSummaryWide]}>
          {/* Active Child & Switcher Bar */}
          {child && (
            <View style={[styles.childBar, isLargeTablet && styles.childBarWide]}>
              <View style={styles.childBarLeft}>
                  <ProfileAvatar uri={child.photoUrl || child.faceEnrollment?.photoUri} size={44} />
                <View>
                  <Text style={styles.childBarName}>{child.name}</Text>
                  <Text style={styles.childBarGrade}>
                    Grade {child.prescription.assignedGrade} • Doctor Prescription Active
                  </Text>
                </View>
              </View>
              {onSwitchChild && (
                <Pressable
                  onPress={onSwitchChild}
                  style={({ pressed }) => [styles.switchBtn, pressed && { opacity: 0.85 }]}
                  accessibilityLabel="Switch Child / Face Scan"
                >
                  <Ionicons name="scan-outline" size={17} color={colors.forest} />
                  <Text style={styles.switchBtnText}>Switch</Text>
                </Pressable>
              )}
            </View>
          )}

          {/* Doctor Prescription Plan Card */}
          {child.prescription && (
            <View style={[styles.rxCard, isLargeTablet && styles.rxCardWide]}>
              <View style={styles.rxHeader}>
                <View style={{ flexDirection: "row", alignItems: "center", gap: 8, flex: 1 }}>
                  <View style={styles.rxIcon}><Ionicons name="medkit" size={16} color={colors.forest} /></View>
                  <Text style={styles.rxTitle} numberOfLines={1}>
                    {child.prescription.prescribedBy || "Doctor's Prescribed Plan"}
                  </Text>
                </View>
                <View style={styles.rxGoalBadge}>
                  <Text style={styles.rxGoalBadgeText}>Target: {child.prescription.dailySentenceGoal}/day</Text>
                </View>
              </View>
              <Text style={styles.rxNotes} numberOfLines={isLargeTablet ? 2 : undefined}>{child.prescription.notes}</Text>
            </View>
          )}
            </View>
          )}

          {/* Hero */}
          <View style={[styles.hero, isLargeTablet && styles.heroWide]}>
            <Text style={styles.heroKicker}>{tt("hrKicker")}</Text>
            <Text style={styles.heroTitle}>{tt("hrTitle")}</Text>
            <Text style={styles.heroBody}>{tt("hrBody")}</Text>

            <View style={styles.heroActions}>
              <Pressable onPress={onOpenHelp} style={({ pressed }) => [styles.heroGhost, pressed && { opacity: 0.8 }]}>
                <Text style={styles.heroGhostText}>{tt("hrHow")}</Text>
              </Pressable>
            </View>
            {isLargeTablet && (
              <View pointerEvents="none" style={styles.heroVisual}>
                <View style={styles.heroVisualHalo} />
                <View style={styles.previewCardBack} />
                <View style={styles.previewCard}>
                  <View style={styles.previewTop}>
                    <View style={styles.previewBubble}>
                      <Ionicons name="chatbubble-ellipses" size={15} color={colors.forest} />
                    </View>
                    <View style={{ flex: 1, gap: 5 }}>
                      <View style={styles.previewLineLong} />
                      <View style={styles.previewLineShort} />
                    </View>
                    <View style={styles.previewCheck}>
                      <Ionicons name="checkmark" size={12} color="white" />
                    </View>
                  </View>
                  <View style={styles.previewScene}>
                    <View style={styles.previewSun} />
                    <View style={styles.previewHill} />
                    <Ionicons name="home" size={53} color={colors.forest} style={styles.previewHome} />
                    <Ionicons name="leaf" size={27} color={colors.greenDeep} style={styles.previewLeaf} />
                  </View>
                  <View style={styles.previewFooter}>
                    <View style={styles.previewDot} />
                    <View style={[styles.previewDot, { opacity: 0.55 }]} />
                    <View style={[styles.previewDot, { opacity: 0.3 }]} />
                    <Ionicons name="volume-high-outline" size={15} color={colors.forest} style={{ marginLeft: "auto" }} />
                  </View>
                </View>
                <View style={styles.previewFloatingIcon}>
                  <Ionicons name="image-outline" size={20} color={colors.forest} />
                </View>
              </View>
            )}
          </View>

          {needsVoiceSetup && (
            <Pressable onPress={onOpenSettings} style={styles.notice}>
              <View style={[styles.noticeIcon, { backgroundColor: colors.yellow }]}>
                <Ionicons name="key-outline" size={20} color={colors.yellowDeep} />
              </View>
              <View style={{ flex: 1 }}>
                <Text style={styles.noticeTitle}>{tt("hmSetupTitle")}</Text>
                <Text style={styles.noticeBody}>{tt("hmSetupBody")}</Text>
              </View>
              <Ionicons name="chevron-forward" size={18} color={colors.textLight} />
            </Pressable>
          )}

          {/* Subjects: Filtered only to subjects prescribed by doctor for this child */}
          <Text style={[type.eyebrow, styles.label]}>
            {tt("hmSubjects")} (Assigned: {child?.prescription.assignedSubjects.join(", ").toUpperCase()})
          </Text>
          <View style={[styles.subjectGrid, isLargeTablet && styles.subjectGridWide]}>
            {SUBJECT_LIST.filter((s) => !child?.prescription?.assignedSubjects || child.prescription.assignedSubjects.includes(s.id)).map((s) => {
              const look = SUBJECT_LOOK[s.id];
              const total = lessonCount(s);
              const done = p ? GRADES.reduce((n, g) => n + chaptersFor(s, g).reduce((m, c) => m + lessonsDone(p, c.id), 0), 0) : 0;
              const chapters = chapterCount(s);
              return (
                <Pressable key={s.id} onPress={() => onOpenSubject(s.id)} style={({ pressed }) => [styles.subject, isLargeTablet && styles.subjectWide, pressed && { backgroundColor: colors.forestLight }]}>
                  <View style={[styles.subjectIcon, isLargeTablet && styles.subjectIconWide, { backgroundColor: look.bg }]}>
                    <Ionicons name={look.icon} size={28} color={look.tint} />
                  </View>
                  <View style={{ flex: 1 }}>
                    <Text style={styles.subjectTitle}>{label(s.title, lang)}</Text>
                    <Text style={styles.subjectSub}>{tt("hmSubjectMeta").replace("{n}", String(chapters))}</Text>
                    <View style={styles.track}>
                      <View style={[styles.fill, { width: `${total ? (done / total) * 100 : 0}%`, backgroundColor: look.tint }]} />
                    </View>
                    <Text style={styles.subjectCount}>{tt("sbLessonsDone").replace("{n}", String(done)).replace("{m}", String(total))}</Text>
                  </View>
                  <Ionicons
                    name={isRTL(lang) ? "chevron-back" : "chevron-forward"}
                    size={22}
                    color={look.tint}
                    style={[isLargeTablet && styles.subjectChevronWide, isLargeTablet && isRTL(lang) && styles.subjectChevronWideRtl]}
                  />
                </Pressable>
              );
            })}
          </View>

          <View style={styles.localRow}>
            <Ionicons name="lock-closed-outline" size={14} color={colors.textLight} />
            <Text style={styles.localText}>{tt("hmLocal")}</Text>
          </View>
        </ScrollView>
      </SafeAreaView>
    </View>
  );
}

const styles = StyleSheet.create({
  body: { paddingHorizontal: 20, paddingTop: 12, paddingBottom: 32 },
  bodyTablet: { maxWidth: 1120, alignSelf: "center", width: "100%", paddingHorizontal: 28 },
  top: { flexDirection: "row", alignItems: "center", gap: 12 },
  greeting: { fontSize: 13.5, color: colors.textMid },
  brand: { fontSize: 21, fontWeight: "800", color: colors.textDark, letterSpacing: -0.3 },
  roundBtn: {
    width: 44,
    height: 44,
    borderRadius: 22,
    backgroundColor: colors.card,
    borderWidth: 1,
    borderColor: colors.border,
    alignItems: "center",
    justifyContent: "center",
  },
  hero: { marginTop: 22, backgroundColor: colors.deep, borderRadius: 24, padding: 24, overflow: "hidden" },
  heroWide: { minHeight: 238, justifyContent: "center", paddingRight: 350 },
  heroKicker: { color: "rgba(255,255,255,0.8)", fontSize: 12, fontWeight: "800", letterSpacing: 1, textTransform: "uppercase" },
  heroTitle: { marginTop: 10, color: "white", fontSize: 29, fontWeight: "700", letterSpacing: -0.4, lineHeight: 36, maxWidth: 250 },
  heroBody: { marginTop: 12, color: "rgba(255,255,255,0.85)", fontSize: 14.5, lineHeight: 21, maxWidth: 420 },
  heroActions: { flexDirection: "row", flexWrap: "wrap", gap: 10, marginTop: 20 },
  heroGhost: { borderRadius: 999, borderWidth: 1.5, borderColor: "rgba(255,255,255,0.5)", paddingVertical: 12, paddingHorizontal: 18, justifyContent: "center" },
  heroGhostText: { color: "white", fontSize: 14.5, fontWeight: "700" },
  heroVisual: { position: "absolute", width: 290, right: 34, top: 18, bottom: 18, alignItems: "center", justifyContent: "center" },
  heroVisualHalo: { position: "absolute", width: 218, height: 218, borderRadius: 109, backgroundColor: "rgba(255,255,255,0.08)", right: 14, top: -18 },
  previewCardBack: { position: "absolute", width: 220, height: 156, borderRadius: 20, backgroundColor: "rgba(226,242,234,0.28)", transform: [{ rotate: "-8deg" }], right: 30, top: 30 },
  previewCard: { width: 236, padding: 12, borderRadius: 19, backgroundColor: "#ffffff", transform: [{ rotate: "3deg" }], shadowColor: "#102b25", shadowOffset: { width: 0, height: 8 }, shadowOpacity: 0.16, shadowRadius: 18, elevation: 5 },
  previewTop: { flexDirection: "row", alignItems: "center", gap: 9, marginBottom: 10 },
  previewBubble: { width: 30, height: 30, borderRadius: 10, backgroundColor: colors.forestLight, alignItems: "center", justifyContent: "center" },
  previewLineLong: { width: 86, height: 5, borderRadius: 3, backgroundColor: colors.cardMuted },
  previewLineShort: { width: 58, height: 4, borderRadius: 3, backgroundColor: colors.cardMuted },
  previewCheck: { width: 20, height: 20, borderRadius: 10, backgroundColor: colors.forest, alignItems: "center", justifyContent: "center" },
  previewScene: { height: 82, borderRadius: 13, backgroundColor: "#e9f2ec", overflow: "hidden", alignItems: "center", justifyContent: "center" },
  previewSun: { position: "absolute", width: 28, height: 28, borderRadius: 14, backgroundColor: colors.yellow, top: 12, right: 22 },
  previewHill: { position: "absolute", width: 210, height: 70, borderRadius: 80, backgroundColor: "#c8dfd1", bottom: -44, right: -16 },
  previewHome: { marginTop: 13 },
  previewLeaf: { position: "absolute", bottom: 15, left: 28 },
  previewFooter: { flexDirection: "row", alignItems: "center", gap: 5, paddingTop: 10 },
  previewDot: { width: 6, height: 6, borderRadius: 3, backgroundColor: colors.forest },
  previewFloatingIcon: { position: "absolute", left: 7, bottom: 5, width: 42, height: 42, borderRadius: 15, alignItems: "center", justifyContent: "center", backgroundColor: colors.yellow, borderWidth: 3, borderColor: colors.deep },
  notice: {
    marginTop: 14,
    flexDirection: "row",
    alignItems: "center",
    gap: 12,
    backgroundColor: colors.card,
    borderRadius: 20,
    borderWidth: 1,
    borderColor: colors.border,
    padding: 14,
  },
  noticeIcon: { width: 40, height: 40, borderRadius: 12, alignItems: "center", justifyContent: "center" },
  noticeTitle: { fontSize: 15, fontWeight: "700", color: colors.textDark },
  noticeBody: { fontSize: 13, color: colors.textMid, marginTop: 2, lineHeight: 18 },
  label: { marginTop: 26, marginBottom: 10, marginHorizontal: 4 },
  subjectGrid: { gap: 12 },
  subjectGridWide: { flexDirection: "row", flexWrap: "wrap" },
  subject: { flexDirection: "row", alignItems: "center", gap: 15, borderRadius: 20, padding: 16, backgroundColor: colors.card, borderWidth: 1, borderColor: colors.border, width: "100%" },
  subjectWide: { width: "31.8%", minHeight: 198, padding: 20, flexDirection: "column", alignItems: "stretch", justifyContent: "flex-start", gap: 13, position: "relative", shadowColor: "#173a2f", shadowOffset: { width: 0, height: 3 }, shadowOpacity: 0.045, shadowRadius: 12, elevation: 1 },
  subjectIcon: { width: 52, height: 52, borderRadius: 16, alignItems: "center", justifyContent: "center" },
  subjectIconWide: { width: 48, height: 48, borderRadius: 15 },
  subjectChevronWide: { position: "absolute", top: 30, right: 22 },
  subjectChevronWideRtl: { right: undefined, left: 22 },
  subjectTitle: { fontSize: 18, fontWeight: "700", color: colors.textDark },
  subjectSub: { fontSize: 13, color: colors.textMid, marginTop: 2 },
  track: { height: 5, borderRadius: 3, backgroundColor: colors.cardMuted, marginTop: 10, overflow: "hidden" },
  fill: { height: "100%", borderRadius: 3 },
  subjectCount: { fontSize: 11.5, color: colors.textMid, marginTop: 5, fontWeight: "600" },
  localRow: { flexDirection: "row", alignItems: "center", justifyContent: "center", gap: 6, marginTop: 22 },
  localText: { fontSize: 12.5, color: colors.textLight },
  childBar: {
    marginTop: 0,
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    backgroundColor: colors.card,
    borderRadius: 20,
    padding: 12,
    borderWidth: 1,
    borderColor: colors.border,
  },
  profileSummary: { gap: 10, marginTop: 14 },
  profileSummaryWide: { flexDirection: "row", alignItems: "stretch", gap: 14 },
  childBarWide: { width: "43%", padding: 16, borderRadius: 22 },
  childBarLeft: {
    flexDirection: "row",
    alignItems: "center",
    gap: 12,
    flex: 1,
  },
  childBarName: {
    fontSize: 15.5,
    fontWeight: "800",
    color: colors.textDark,
  },
  childBarGrade: {
    fontSize: 12,
    color: colors.textMid,
    marginTop: 2,
  },
  switchBtn: {
    flexDirection: "row",
    alignItems: "center",
    gap: 6,
    backgroundColor: colors.forestLight,
    paddingVertical: 7,
    paddingHorizontal: 12,
    borderRadius: 14,
    borderWidth: 1,
    borderColor: colors.border,
  },
  switchBtnText: {
    fontSize: 13,
    fontWeight: "800",
    color: colors.forest,
  },
  rxCard: {
    marginTop: 0,
    backgroundColor: colors.card,
    borderRadius: 18,
    padding: 14,
    borderWidth: 1,
    borderColor: colors.border,
    gap: 6,
  },
  rxCardWide: { flex: 1, justifyContent: "center", paddingHorizontal: 18, borderRadius: 22, backgroundColor: colors.forestLight, borderColor: colors.forestLight },
  rxIcon: { width: 34, height: 34, borderRadius: 11, backgroundColor: colors.card, alignItems: "center", justifyContent: "center" },
  rxHeader: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
  },
  rxTitle: {
    fontSize: 13.5,
    fontWeight: "800",
    color: colors.forest,
  },
  rxGoalBadge: {
    backgroundColor: colors.forest,
    paddingVertical: 3,
    paddingHorizontal: 8,
    borderRadius: 10,
  },
  rxGoalBadgeText: {
    fontSize: 11,
    fontWeight: "800",
    color: "white",
  },
  rxNotes: {
    fontSize: 12.5,
    color: colors.textDark,
    lineHeight: 17,
  },
});
