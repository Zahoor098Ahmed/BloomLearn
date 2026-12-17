import { useEffect, useState } from "react";
import { View, Text, Pressable, StyleSheet, ScrollView, Platform, Image, useWindowDimensions } from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import Svg, { Circle, Defs, LinearGradient, Path, Rect, Stop } from "react-native-svg";
import LanguageToggle from "../components/LanguageToggle";
import { Ionicons } from "@expo/vector-icons";
import { useSettings } from "../context/SettingsContext";
import { t, type TKey, isRTL } from "../modules/i18n";
import { useResponsive } from "../modules/responsive";
import { isAiConfigured } from "../modules/aiImage";
import { nativeSpeechAvailable } from "../modules/voice";
import { getProgress, lessonsDone, type ProgressData } from "../modules/progress";
import { SUBJECT_LIST, GRADES, chaptersFor, chapterCount, lessonCount, label, type SubjectId } from "../modules/curriculum";
import ProfileAvatar from "../components/ProfileAvatar";
import RingAvatar from "../components/RingAvatar";
import { getActiveProfile, subscribeActiveChild, type ChildProfile } from "../modules/childProfiles";
import BlueBackdrop, { useWaveSpace } from "../components/BlueBackdrop";
import { planAuthor, planNotes, childName } from "../modules/planText";
import { textGlow } from "../theme";

interface Props {
  onOpenTalk: (text?: string) => void;
  onOpenSubject: (id: SubjectId) => void;
  onOpenSettings: () => void;
  onOpenHelp: () => void;
  onSwitchChild?: () => void;
}

// Home has its own bright blue look (the rest of the app keeps the forest theme)
const C = {
  page: "#eef3fa",
  card: "#ffffff",
  line: "#e3eaf5",
  ink: "#0f1f3d",
  mid: "#5b6b86",
  soft: "#8a98b0",
  navy: "#0b3a82",
  blue: "#1565d8",
  green: "#16a34a",
  greenBright: "#2ecc71",
  greenSoft: "#e3f7ea",
};

// The banner illustration (tablet, apple, boy, hills), cut from the Home design
const HERO_ART = require("../../assets/hero-picture-talk.png");
const HERO_ART_AR = require("../../assets/hero-picture-talk-ar.png");
const HERO_ART_RATIO = 814 / 384;
const HERO_H = 250;
// the banner blue where the picture starts on a phone; the picture fades in from it
const HERO_JOIN = "#004f9f";
// the blue along the picture's left edge; beside the copy the banner reaches it, then fades in
const HERO_EDGE = "#0058ad";

// Icon tile, bar and wave colours per subject card
const LOOK: Record<SubjectId, { icon: keyof typeof Ionicons.glyphMap; tint: string; bg: string }> = {
  english: { icon: "book-outline", tint: "#1e6fd9", bg: "#e2eefd" },
  math: { icon: "calculator-outline", tint: "#16a34a", bg: "#dff5e7" },
  science: { icon: "flask-outline", tint: "#6d3fd4", bg: "#ece4fc" },
};

/** "Dr. Fatima" -> "DF" */
function initials(name: string): string {
  const letters = name.split(/\s+/).map((w) => w.replace(/[^A-Za-z؀-ۿ]/g, "")[0]).filter(Boolean);
  return (letters.slice(0, 2).join("") || "Dr").toUpperCase();
}

export default function HomeScreen({ onOpenSubject, onOpenSettings, onOpenHelp, onSwitchChild }: Props) {
  const waveSpace = useWaveSpace();
  const { settings } = useSettings();
  const { isTablet, isLargeTablet } = useResponsive();
  const lang = settings.language;
  const tt = (k: TKey) => t(k, lang);
  const rtl = isRTL(lang);
  const wide = isTablet || isLargeTablet;
  // the banner puts the picture beside the copy only when both fit
  const { width: screenW } = useWindowDimensions();
  const heroW = Math.min(screenW - (wide ? 56 : 32), 1120 - 56);
  const heroWide = heroW >= 860;
  const artW = Math.round(HERO_H * HERO_ART_RATIO);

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
  const greeting = child ? `${baseGreeting}, ${childName(child.name, lang, child.nameAr).split(" ")[0]}!` : `${baseGreeting}!`;

  // English: "Speak. See. Learn." -> last word in green; Arabic: "تحدث. شاهد. تعلم." -> middle word in green
  const titleWords = tt("hrTitle").trim().split(/\s+/);
  const greenIdx = rtl && titleWords.length === 3 ? 1 : titleWords.length - 1;
  const heroArt = rtl ? HERO_ART_AR : HERO_ART;

  // Phones need an OpenAI key or the BloomLearn server for voice-to-text.
  const needsVoiceSetup = Platform.OS !== "web" && !isAiConfigured() && !nativeSpeechAvailable();

  const assigned = child?.prescription?.assignedSubjects;
  const subjects = SUBJECT_LIST.filter((s) => !assigned || assigned.includes(s.id));
  const photo = child?.photoUrl || child?.faceEnrollment?.photoUri;

  return (
    <View style={{ flex: 1, backgroundColor: C.page, overflow: "hidden" }}>
      <BlueBackdrop />
      <SafeAreaView style={{ flex: 1 }} edges={["top"]}>
        {/* Greeting bar: stays at the top while the page scrolls under it */}
        <View style={[styles.greetWrap, wide && styles.bodyWide, wide && { paddingTop: 12 }]}>
          <View style={[styles.card, styles.greetCard, !wide && styles.greetBarPhone]}>
            <RingAvatar uri={photo} emoji={child?.avatarIcon} size={wide ? 50 : 42} />
            <View style={{ flex: 1, minWidth: 0 }}>
              {wide ? (
                <>
                  <Text style={[styles.greeting, { fontSize: 22 }]} numberOfLines={1}>
                    {greeting}
                  </Text>
                  <Text style={styles.tagline} numberOfLines={1}>
                    {tt("hmTagline")}
                  </Text>
                </>
              ) : (
                // a phone: just the child's name, big (no "Good morning" line)
                <>
                  {!child && (
                    <Text style={styles.tagline} numberOfLines={1}>
                      {tt("hmTagline")}
                    </Text>
                  )}
                  <Text style={[styles.greeting, { fontSize: child ? 21 : 19 }]} numberOfLines={1}>
                    {child ? `${childName(child.name, lang, child.nameAr).split(" ")[0]}!` : `${baseGreeting}!`}
                  </Text>
                </>
              )}
            </View>
            <LanguageToggle compact={!wide} />
            <Pressable onPress={onOpenSettings} style={styles.roundBtn} accessibilityLabel={tt("stTitle")}>
              <Ionicons name="settings-outline" size={20} color={C.navy} />
            </Pressable>
          </View>
        </View>
        <ScrollView contentContainerStyle={[styles.body, wide && styles.bodyWide, { paddingBottom: waveSpace }]} showsVerticalScrollIndicator={false}>
          {/* Child + doctor plan */}
          {child && (
            <View style={[styles.duo, wide && styles.duoWide]}>
              <View style={[styles.card, styles.childCard, wide && { width: "42%" }]}>
                {photo ? (
                  <ProfileAvatar uri={photo} size={46} />
                ) : (
                  <View style={styles.emojiAvatar}>
                    <Text style={{ fontSize: 24 }}>{child.avatarIcon}</Text>
                  </View>
                )}
                <View style={{ flex: 1 }}>
                  <Text style={styles.cardName} numberOfLines={1}>
                    {childName(child.name, lang, child.nameAr)}
                  </Text>
                  <Text style={styles.cardMeta} numberOfLines={1}>
                    {rtl
                      ? `الصف ${child.prescription.assignedGrade} • خطة الطبيب مفعّلة`
                      : `Grade ${child.prescription.assignedGrade} • Doctor Prescription Active`}
                  </Text>
                </View>
                {onSwitchChild && (
                  <Pressable
                    onPress={onSwitchChild}
                    style={({ pressed }) => [styles.switchPill, pressed && { opacity: 0.85 }]}
                    accessibilityLabel={rtl ? "تبديل الطفل" : "Switch child"}
                  >
                    <Ionicons name="swap-horizontal" size={16} color={C.green} />
                    <Text style={styles.switchText}>{rtl ? "تبديل" : "Switch"}</Text>
                  </Pressable>
                )}
              </View>

              {child.prescription && (
                <View style={[styles.card, styles.rxCard, wide && { flex: 1 }]}>
                  <View style={styles.rxBadge}>
                    <Text style={styles.rxBadgeText}>{initials(child.prescription.prescribedBy || "Doctor")}</Text>
                  </View>
                  <View style={{ flex: 1 }}>
                    <Text style={styles.cardName} numberOfLines={1}>
                      {planAuthor(child.prescription.prescribedBy, settings.language)}
                    </Text>
                    <Text style={styles.rxNotes} numberOfLines={2}>
                      {planNotes(child.prescription.notes, settings.language)}
                    </Text>
                  </View>
                  <View style={styles.targetPill}>
                    <Ionicons name="locate" size={15} color="white" />
                    <Text style={styles.targetText}>
                      {rtl ? `الهدف: ${child.prescription.dailySentenceGoal}/يوم` : `Target: ${child.prescription.dailySentenceGoal}/day`}
                    </Text>
                  </View>
                </View>
              )}
            </View>
          )}

          {/* Hero: English = text left + art right; Arabic = art left + text right (proper RTL, zero overlap) */}
          <View style={[styles.hero, heroWide && { height: HERO_H, padding: 0, flexDirection: "row", alignItems: "center", direction: "ltr" }]}>
            <Svg style={StyleSheet.absoluteFill} preserveAspectRatio="none" viewBox="0 0 100 100">
              <Defs>
                {/* beside the copy: flows from copy side into picture edge; phone: top to bottom */}
                <LinearGradient
                  id="heroBg"
                  x1={heroWide && rtl ? "1" : "0"}
                  y1="0"
                  x2={heroWide && !rtl ? "1" : "0"}
                  y2={heroWide ? "0" : "1"}
                >
                  <Stop offset="0" stopColor="#003a78" />
                  {/* reach the picture's own edge blue exactly where the picture starts */}
                  <Stop offset={heroWide ? String(Math.max(0.3, 1 - artW / heroW)) : "0.5"} stopColor={heroWide ? HERO_EDGE : HERO_JOIN} />
                  <Stop offset="1" stopColor={heroWide ? HERO_EDGE : HERO_JOIN} />
                </LinearGradient>
              </Defs>
              <Rect x="0" y="0" width="100" height="100" fill="url(#heroBg)" />
              {heroWide && (
                <Path
                  d="M38 100 C 46 86, 56 84, 64 82 L64 100 Z"
                  fill="#0b8a5c"
                  opacity="0.9"
                  transform={rtl ? "translate(100 0) scale(-1 1)" : undefined}
                />
              )}
            </Svg>

            {heroWide && rtl && (
              <View pointerEvents="none" style={{ width: artW, height: HERO_H, overflow: "hidden" }}>
                <Image source={heroArt} style={{ width: artW, height: HERO_H }} resizeMode="cover" />
                {/* soften the picture's right edge into the banner */}
                <Svg style={styles.heroFadeRight} preserveAspectRatio="none" viewBox="0 0 10 100">
                  <Defs>
                    <LinearGradient id="fadeBlueAr" x1="1" y1="0" x2="0" y2="0">
                      <Stop offset="0" stopColor={HERO_EDGE} stopOpacity="1" />
                      <Stop offset="0.35" stopColor={HERO_EDGE} stopOpacity="0.75" />
                      <Stop offset="1" stopColor={HERO_EDGE} stopOpacity="0" />
                    </LinearGradient>
                    <LinearGradient id="fadeGreenAr" x1="1" y1="0" x2="0" y2="0">
                      <Stop offset="0" stopColor="#0b8a5c" stopOpacity="1" />
                      <Stop offset="0.35" stopColor="#0b8a5c" stopOpacity="0.75" />
                      <Stop offset="1" stopColor="#0b8a5c" stopOpacity="0" />
                    </LinearGradient>
                  </Defs>
                  <Rect x="0" y="0" width="10" height="80" fill="url(#fadeBlueAr)" />
                  <Rect x="0" y="80" width="10" height="20" fill="url(#fadeGreenAr)" />
                </Svg>
              </View>
            )}

            <View
              style={[
                styles.heroText,
                heroWide && { flex: 1, paddingLeft: rtl ? 12 : 34, paddingRight: rtl ? 34 : 12 },
                rtl && { direction: "rtl", alignItems: "flex-start" },
              ]}
            >
              <Text style={[styles.heroKicker, rtl && { letterSpacing: 0, writingDirection: "rtl", textAlign: "right" }]}>{tt("hrKicker")}</Text>
              <Text style={[styles.heroTitle, heroWide && { fontSize: 38, lineHeight: 46 }, rtl && { letterSpacing: 0, writingDirection: "rtl", textAlign: "right" }]}>
                {titleWords.map((word, idx) => (
                  <Text key={idx} style={idx === greenIdx ? { color: C.greenBright } : undefined}>
                    {idx > 0 ? " " : ""}
                    {word}
                  </Text>
                ))}
              </Text>
              <Text style={[styles.heroBody, rtl && { writingDirection: "rtl", textAlign: "right" }]}>{tt("hrBody")}</Text>
            </View>

            {heroWide && !rtl && (
              <View pointerEvents="none" style={{ width: artW, height: HERO_H, overflow: "hidden" }}>
                <Image source={heroArt} style={{ width: artW, height: HERO_H }} resizeMode="cover" />
                {/* soften the picture's left edge into the banner */}
                <Svg style={styles.heroFade} preserveAspectRatio="none" viewBox="0 0 10 100">
                  <Defs>
                    <LinearGradient id="fadeBlue" x1="0" y1="0" x2="1" y2="0">
                      <Stop offset="0" stopColor={HERO_EDGE} stopOpacity="1" />
                      <Stop offset="0.35" stopColor={HERO_EDGE} stopOpacity="0.75" />
                      <Stop offset="1" stopColor={HERO_EDGE} stopOpacity="0" />
                    </LinearGradient>
                    <LinearGradient id="fadeGreen" x1="0" y1="0" x2="1" y2="0">
                      <Stop offset="0" stopColor="#0b8a5c" stopOpacity="1" />
                      <Stop offset="0.35" stopColor="#0b8a5c" stopOpacity="0.75" />
                      <Stop offset="1" stopColor="#0b8a5c" stopOpacity="0" />
                    </LinearGradient>
                  </Defs>
                  <Rect x="0" y="0" width="10" height="80" fill="url(#fadeBlue)" />
                  <Rect x="0" y="80" width="10" height="20" fill="url(#fadeGreen)" />
                </Svg>
              </View>
            )}

            {!heroWide && (
              <View pointerEvents="none" style={[styles.heroArtPhone, { width: heroW, height: heroW / HERO_ART_RATIO }]}>
                <Image source={heroArt} style={{ width: heroW, height: heroW / HERO_ART_RATIO }} resizeMode="cover" />
                {/* soften the picture's top edge into the banner */}
                <Svg style={styles.heroFadeTop} preserveAspectRatio="none" viewBox="0 0 100 10">
                  <Defs>
                    <LinearGradient id="heroFadeTop" x1="0" y1="0" x2="0" y2="1">
                      <Stop offset="0" stopColor={HERO_JOIN} stopOpacity="1" />
                      <Stop offset="0.35" stopColor={HERO_JOIN} stopOpacity="0.75" />
                      <Stop offset="1" stopColor={HERO_JOIN} stopOpacity="0" />
                    </LinearGradient>
                  </Defs>
                  <Rect x="0" y="0" width="100" height="10" fill="url(#heroFadeTop)" />
                </Svg>
              </View>
            )}
          </View>

          {needsVoiceSetup && (
            <Pressable onPress={onOpenSettings} style={[styles.card, styles.notice]}>
              <View style={styles.noticeIcon}>
                <Ionicons name="key-outline" size={20} color="#b7791f" />
              </View>
              <View style={{ flex: 1 }}>
                <Text style={styles.cardName}>{tt("hmSetupTitle")}</Text>
                <Text style={styles.rxNotes}>{tt("hmSetupBody")}</Text>
              </View>
              <Ionicons name={rtl ? "chevron-back" : "chevron-forward"} size={18} color={C.soft} />
            </Pressable>
          )}

          {/* Subjects */}
          <View style={styles.sectionRow}>
            <Ionicons name="layers" size={18} color={C.navy} />
            <Text style={[styles.sectionTitle, rtl && { letterSpacing: 0 }]}>{rtl ? tt("hmSubjects") : tt("hmSubjects").toUpperCase()}</Text>
            {assigned && (
              <Text style={[styles.sectionNote, rtl && { letterSpacing: 0 }]}>
                {rtl
                  ? `(${tt("hmAssigned")}: ${subjects.map((s) => label(s.title, lang)).join("، ")})`
                  : `(${tt("hmAssigned").toUpperCase()}: ${assigned.map((s) => s.toUpperCase()).join(", ")})`}
              </Text>
            )}
          </View>

          <View style={[styles.grid, wide && styles.gridWide]}>
            {subjects.map((s) => {
              const look = LOOK[s.id];
              const total = lessonCount(s);
              const done = p ? GRADES.reduce((n, g) => n + chaptersFor(s, g).reduce((m, c) => m + lessonsDone(p, c.id), 0), 0) : 0;
              const pct = total ? Math.max(done ? 4 : 0, (done / total) * 100) : 0;
              return (
                <Pressable
                  key={s.id}
                  onPress={() => onOpenSubject(s.id)}
                  style={({ pressed }) => [styles.card, styles.subject, wide && styles.subjectWide, pressed && { transform: [{ scale: 0.98 }] }]}
                >
                  {/* soft wave in the corner */}
                  <Svg pointerEvents="none" style={styles.wave} viewBox="0 0 120 120">
                    <Path d="M120 10 C 80 30, 100 80, 40 120 L120 120 Z" fill={look.tint} opacity="0.07" />
                    <Path d="M120 50 C 95 70, 105 100, 70 120 L120 120 Z" fill={look.tint} opacity="0.08" />
                  </Svg>
                  <View style={styles.subjectTop}>
                    <View style={[styles.subjectIcon, { backgroundColor: look.bg }]}>
                      <Ionicons name={look.icon} size={28} color={look.tint} />
                    </View>
                    <View style={styles.chevron}>
                      <Ionicons name={rtl ? "chevron-back" : "chevron-forward"} size={18} color={C.navy} />
                    </View>
                  </View>
                  <Text style={styles.subjectTitle}>{label(s.title, lang)}</Text>
                  <Text style={styles.subjectMeta}>{tt("hmSubjectMeta").replace("{n}", String(chapterCount(s)))}</Text>
                  <View style={styles.track}>
                    <View style={[styles.fill, { width: `${pct}%`, backgroundColor: look.tint }]} />
                  </View>
                  <Text style={styles.subjectCount}>
                    {tt("sbLessonsDone").replace("{n}", String(done)).replace("{m}", String(total))}
                  </Text>
                </Pressable>
              );
            })}
          </View>

          <View style={styles.localRow}>
            <Ionicons name="lock-closed-outline" size={14} color={C.navy} style={textGlow} />
            <Text style={styles.localText}>{tt("hmLocal")}</Text>
          </View>
        </ScrollView>
      </SafeAreaView>
    </View>
  );
}

const shadow = {
  shadowColor: "#0b3a82",
  shadowOpacity: 0.08,
  shadowRadius: 16,
  shadowOffset: { width: 0, height: 6 },
  elevation: 3,
};

const styles = StyleSheet.create({
  body: { paddingHorizontal: 16, paddingTop: 12, paddingBottom: 32, gap: 14 },
  bodyWide: { maxWidth: 1120, alignSelf: "center", width: "100%", paddingHorizontal: 28, gap: 18 },
  card: { backgroundColor: C.card, borderRadius: 20, borderWidth: 1, borderColor: C.line, ...shadow },

  greetCard: { flexDirection: "row", alignItems: "center", gap: 12, paddingVertical: 12, paddingHorizontal: 14 },
  // a phone: an app bar from edge to edge at the very top, not a floating card
  greetWrap: { zIndex: 2 },
  greetBarPhone: {
    marginHorizontal: 0,
    marginTop: 0,
    borderRadius: 0,
    borderBottomLeftRadius: 22,
    borderBottomRightRadius: 22,
    borderWidth: 0,
    paddingHorizontal: 16,
    paddingTop: 12,
    paddingBottom: 14,
    gap: 10,
    shadowOpacity: 0.1,
  },
  emojiAvatar: {
    width: 46,
    height: 46,
    borderRadius: 23,
    backgroundColor: "#e2eefd",
    alignItems: "center",
    justifyContent: "center",
  },
  greeting: { fontSize: 17, fontWeight: "800", color: C.ink, letterSpacing: -0.3 },
  tagline: { fontSize: 13, color: C.mid, marginTop: 2, fontWeight: "600" },
  roundBtn: {
    width: 42,
    height: 42,
    borderRadius: 21,
    backgroundColor: "#eef3fa",
    alignItems: "center",
    justifyContent: "center",
  },

  duo: { gap: 12 },
  duoWide: { flexDirection: "row", alignItems: "stretch", gap: 16 },
  childCard: { flexDirection: "row", alignItems: "center", gap: 12, padding: 14 },
  cardName: { fontSize: 16, fontWeight: "800", color: C.ink },
  cardMeta: { fontSize: 12, color: C.mid, marginTop: 2 },
  switchPill: {
    flexDirection: "row",
    alignItems: "center",
    gap: 6,
    backgroundColor: C.greenSoft,
    paddingVertical: 8,
    paddingHorizontal: 14,
    borderRadius: 14,
  },
  switchText: { fontSize: 13.5, fontWeight: "800", color: C.green },
  rxCard: { flexDirection: "row", alignItems: "center", gap: 12, padding: 14 },
  rxBadge: {
    width: 42,
    height: 42,
    borderRadius: 21,
    backgroundColor: C.blue,
    alignItems: "center",
    justifyContent: "center",
  },
  rxBadgeText: { color: "white", fontWeight: "800", fontSize: 14 },
  rxNotes: { fontSize: 12, color: C.mid, marginTop: 2, lineHeight: 16 },
  targetPill: {
    flexDirection: "row",
    alignItems: "center",
    gap: 6,
    backgroundColor: C.green,
    paddingVertical: 8,
    paddingHorizontal: 14,
    borderRadius: 18,
  },
  targetText: { color: "white", fontSize: 13, fontWeight: "800" },

  hero: { borderRadius: 24, overflow: "hidden", padding: 22, justifyContent: "center", ...shadow },
  heroText: { zIndex: 1 },
  heroKicker: { color: C.greenBright, fontSize: 12.5, fontWeight: "800", letterSpacing: 1.2, textTransform: "uppercase" },
  heroTitle: { marginTop: 8, color: "white", fontSize: 30, fontWeight: "800", letterSpacing: -0.6, lineHeight: 37 },
  heroBody: { marginTop: 10, color: "rgba(255,255,255,0.88)", fontSize: 14.5, lineHeight: 21, maxWidth: 440 },
  howBtn: {
    marginTop: 18,
    alignSelf: "flex-start",
    flexDirection: "row",
    alignItems: "center",
    gap: 8,
    backgroundColor: "white",
    paddingVertical: 12,
    paddingHorizontal: 18,
    borderRadius: 14,
  },
  howText: { color: C.navy, fontSize: 14.5, fontWeight: "800" },

  heroFade: { position: "absolute", left: 0, top: 0, bottom: 0, width: 120 },
  heroFadeRight: { position: "absolute", right: 0, top: 0, bottom: 0, width: 120 },
  // on a phone the picture runs edge to edge under the copy
  heroArtPhone: { marginTop: 18, marginHorizontal: -22, marginBottom: -22 },
  heroFadeTop: { position: "absolute", left: 0, right: 0, top: 0, height: 60 },

  notice: { flexDirection: "row", alignItems: "center", gap: 12, padding: 14 },
  noticeIcon: { width: 40, height: 40, borderRadius: 12, alignItems: "center", justifyContent: "center", backgroundColor: "#fdf1d6" },

  sectionRow: { flexDirection: "row", alignItems: "center", flexWrap: "wrap", gap: 8, marginTop: 6, marginHorizontal: 4 },
  sectionTitle: { fontSize: 14, fontWeight: "900", color: C.navy, letterSpacing: 0.8, ...textGlow },
  sectionNote: { fontSize: 12, fontWeight: "700", color: "#33476b", letterSpacing: 0.4, ...textGlow },

  grid: { gap: 14 },
  gridWide: { flexDirection: "row", flexWrap: "wrap", gap: 16 },
  subject: { padding: 18, overflow: "hidden", minHeight: 170 },
  subjectWide: { flex: 1, minWidth: 220 },
  wave: { position: "absolute", right: 0, bottom: 0, width: 140, height: 140 },
  subjectTop: { flexDirection: "row", alignItems: "flex-start", justifyContent: "space-between" },
  subjectIcon: { width: 54, height: 54, borderRadius: 16, alignItems: "center", justifyContent: "center" },
  chevron: {
    width: 36,
    height: 36,
    borderRadius: 18,
    backgroundColor: "#eef3fa",
    alignItems: "center",
    justifyContent: "center",
  },
  subjectTitle: { marginTop: 14, fontSize: 19, fontWeight: "800", color: C.ink },
  subjectMeta: { fontSize: 13, color: C.mid, marginTop: 3 },
  track: { height: 6, borderRadius: 3, backgroundColor: "#e8eef7", marginTop: 14, overflow: "hidden" },
  fill: { height: "100%", borderRadius: 3 },
  subjectCount: { fontSize: 12.5, color: C.mid, marginTop: 8, fontWeight: "600" },

  // no box: the text keeps its colour and a white glow keeps it clear over the waves
  localRow: { flexDirection: "row", alignItems: "center", justifyContent: "center", gap: 6, marginTop: 10, marginBottom: 8 },
  localText: { fontSize: 12.5, fontWeight: "700", color: C.navy, ...textGlow },
});
