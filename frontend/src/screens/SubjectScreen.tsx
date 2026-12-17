import { useEffect, useState } from "react";
import { View, Text, Pressable, StyleSheet, ScrollView, Image, useWindowDimensions } from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import Svg, { Defs, LinearGradient, Rect, Stop } from "react-native-svg";
import { Ionicons } from "@expo/vector-icons";
import { useSettings } from "../context/SettingsContext";
import { t, type TKey, isRTL } from "../modules/i18n";
import { useResponsive } from "../modules/responsive";
import { subjectById, chaptersFor, label, GRADES, type Chapter, type Grade, type SubjectId } from "../modules/curriculum";
import { getProgress, lessonsDone, type ProgressData } from "../modules/progress";
import TopBar from "../components/TopBar";
import { SUBJECT_LOOK } from "../components/subjectLook";
import { getActiveProfile } from "../modules/childProfiles";
import { chapterPic } from "../components/chapterPic";
import BlueBackdrop, { useWaveSpace } from "../components/BlueBackdrop";

interface Props {
  subjectId: SubjectId;
  onBack: () => void;
  onOpenChapter: (chapterId: string) => void;
}

// the same bright blue look as Home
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
  greenSoft: "#dcf7e6",
};

// the banner picture for each subject, cut from the design, and the blue its inner edge fades from
const ART: Record<SubjectId, { src: number; srcAr: number; ratio: number; edge: string }> = {
  english: {
    src: require("../../assets/hero-english.png"),
    srcAr: require("../../assets/hero-english-ar.png"),
    ratio: 984 / 350,
    edge: "#0066cf",
  },
  math: {
    src: require("../../assets/hero-picture-talk.png"),
    srcAr: require("../../assets/hero-picture-talk-ar.png"),
    ratio: 814 / 384,
    edge: "#004f9f",
  },
  science: {
    src: require("../../assets/hero-picture-talk.png"),
    srcAr: require("../../assets/hero-picture-talk-ar.png"),
    ratio: 814 / 384,
    edge: "#004f9f",
  },
};
const BANNER_H = 240;
// the banner blue where the picture starts; the picture fades in from it
const JOIN = "#0052bd";
const FADE_W = 120;

export default function SubjectScreen({ subjectId, onBack, onOpenChapter }: Props) {
  const waveSpace = useWaveSpace();
  const { settings } = useSettings();
  const { isTablet, isLargeTablet } = useResponsive();
  const lang = settings.language;
  const tt = (k: TKey) => t(k, lang);
  const rtl = isRTL(lang);
  const subject = subjectById(subjectId);
  const look = SUBJECT_LOOK[subjectId];
  const art = ART[subjectId];
  const artSrc = rtl ? art.srcAr : art.src;
  const activeChild = getActiveProfile();

  const [grade, setGrade] = useState<Grade>(activeChild?.prescription?.assignedGrade ?? 1);
  const [p, setP] = useState<ProgressData | null>(null);
  useEffect(() => {
    getProgress().then((d) => setP({ ...d }));
  }, []);

  const chapters = chaptersFor(subject, grade);

  // the banner puts the picture beside the copy only when both fit
  const { width: screenW } = useWindowDimensions();
  const pad = isTablet ? 28 : 16;
  const bannerW = Math.min(screenW - pad * 2, 1160 - 56);
  const bannerWide = bannerW >= 820;
  // the picture is as tall as the banner, but leaves the copy at least 330px
  const artW = Math.min(Math.round(BANNER_H * art.ratio), bannerW - 330 - 40);
  const twoCols = isTablet || isLargeTablet || screenW >= 760;
  // a phone: five grade pills in one row, no room for the tick
  const narrow = screenW < 600;

  return (
    <View style={{ flex: 1, backgroundColor: C.page, overflow: "hidden" }}>
      <BlueBackdrop />
      <SafeAreaView style={{ flex: 1 }} edges={["top"]}>
        <View style={[styles.head, { paddingHorizontal: pad }]}>
          <TopBar title={label(subject.title, lang)} onBack={onBack} />
        </View>

        <ScrollView contentContainerStyle={[styles.body, { paddingHorizontal: pad }, { paddingBottom: waveSpace }]} showsVerticalScrollIndicator={false}>
          {/* Banner: English = text left + art right; Arabic = art left + text right (same as HomeScreen) */}
          <View style={[styles.banner, bannerWide && { height: BANNER_H, padding: 0, flexDirection: "row", alignItems: "center", direction: "ltr" }]}>
            <Svg style={StyleSheet.absoluteFill} preserveAspectRatio="none" viewBox="0 0 100 100">
              <Defs>
                {/* beside the copy: flows from copy side into picture edge; under it (phone): top to bottom */}
                <LinearGradient
                  id="sbBg"
                  x1={bannerWide && rtl ? "1" : "0"}
                  y1="0"
                  x2={bannerWide && !rtl ? "1" : "0"}
                  y2={bannerWide ? "0" : "1"}
                >
                  <Stop offset="0" stopColor="#003a9b" />
                  <Stop offset={bannerWide ? String(Math.max(0.3, 1 - artW / bannerW)) : "0.5"} stopColor={JOIN} />
                  <Stop offset="1" stopColor={JOIN} />
                </LinearGradient>
              </Defs>
              <Rect x="0" y="0" width="100" height="100" fill="url(#sbBg)" />
            </Svg>

            {bannerWide && rtl && (
              <View pointerEvents="none" style={{ width: artW, height: BANNER_H, overflow: "hidden" }}>
                <Image source={artSrc} style={{ width: artW, height: BANNER_H }} resizeMode="cover" />
                {/* soften the picture's right edge into the banner */}
                <Svg style={styles.artFadeRight} preserveAspectRatio="none" viewBox="0 0 10 100">
                  <Defs>
                    <LinearGradient id="sbFadeAr" x1="1" y1="0" x2="0" y2="0">
                      <Stop offset="0" stopColor={JOIN} stopOpacity="1" />
                      <Stop offset="0.35" stopColor={JOIN} stopOpacity="0.75" />
                      <Stop offset="1" stopColor={JOIN} stopOpacity="0" />
                    </LinearGradient>
                  </Defs>
                  <Rect x="0" y="0" width="10" height="100" fill="url(#sbFadeAr)" />
                </Svg>
              </View>
            )}

            <View
              style={[
                styles.bannerCopy,
                bannerWide && { flex: 1, paddingLeft: rtl ? 12 : 32, paddingRight: rtl ? 32 : 12 },
                rtl && { direction: "rtl", alignItems: "flex-start" },
              ]}
            >
              <View style={styles.gradePill}>
                <Ionicons name="school" size={16} color={C.navy} />
                <Text style={styles.gradePillText}>{tt("sbGrade").replace("{n}", String(grade))}</Text>
              </View>
              <Text
                style={[styles.bannerTitle, bannerWide && { fontSize: 44, lineHeight: 50 }, rtl && { letterSpacing: 0, writingDirection: "rtl", textAlign: "right" }]}
                numberOfLines={1}
                adjustsFontSizeToFit
              >
                {label(subject.title, lang)}
              </Text>
              <Text style={[styles.bannerSub, rtl && { writingDirection: "rtl", textAlign: "right" }]}>{tt(look.blurb)}</Text>
              {chapters.length > 0 && (
                <Pressable
                  onPress={() => onOpenChapter(chapters[0].id)}
                  style={({ pressed }) => [styles.startBtn, pressed && { opacity: 0.9 }]}
                >
                  <Ionicons name="play" size={16} color={C.navy} />
                  <Text style={styles.startText}>{rtl ? "ابدأ التعلم" : "Start Learning"}</Text>
                </Pressable>
              )}
            </View>

            {bannerWide && !rtl && (
              <View pointerEvents="none" style={{ width: artW, height: BANNER_H, overflow: "hidden" }}>
                <Image source={artSrc} style={{ width: artW, height: BANNER_H }} resizeMode="cover" />
                {/* soften the picture's left edge into the banner */}
                <Svg style={styles.artFade} preserveAspectRatio="none" viewBox="0 0 10 100">
                  <Defs>
                    <LinearGradient id="sbFade" x1="0" y1="0" x2="1" y2="0">
                      <Stop offset="0" stopColor={JOIN} stopOpacity="1" />
                      <Stop offset="0.35" stopColor={JOIN} stopOpacity="0.75" />
                      <Stop offset="1" stopColor={JOIN} stopOpacity="0" />
                    </LinearGradient>
                  </Defs>
                  <Rect x="0" y="0" width="10" height="100" fill="url(#sbFade)" />
                </Svg>
              </View>
            )}

            {!bannerWide && (
              <View pointerEvents="none" style={[styles.artPhone, { width: bannerW, height: bannerW / art.ratio }]}>
                <Image source={artSrc} style={{ width: bannerW, height: bannerW / art.ratio }} resizeMode="cover" />
                {/* soften the picture's top edge into the banner */}
                <Svg style={styles.artFadeTop} preserveAspectRatio="none" viewBox="0 0 100 10">
                  <Defs>
                    <LinearGradient id="sbFadeTop" x1="0" y1="0" x2="0" y2="1">
                      <Stop offset="0" stopColor={JOIN} stopOpacity="1" />
                      <Stop offset="0.35" stopColor={JOIN} stopOpacity="0.75" />
                      <Stop offset="1" stopColor={JOIN} stopOpacity="0" />
                    </LinearGradient>
                  </Defs>
                  <Rect x="0" y="0" width="100" height="10" fill="url(#sbFadeTop)" />
                </Svg>
              </View>
            )}
          </View>

          {/* Grade picker */}
          <View style={styles.sectionRow}>
            <Ionicons name="school" size={18} color={C.navy} />
            <Text style={styles.sectionTitle}>{tt("sbChooseGrade")}:</Text>
          </View>
          <View style={styles.grades}>
            {GRADES.map((g) => {
              const on = g === grade;
              const has = chaptersFor(subject, g).length > 0;
              return (
                <Pressable
                  key={g}
                  onPress={() => setGrade(g)}
                  style={[styles.gradeChip, on && styles.gradeChipOn]}
                  accessibilityRole="button"
                  accessibilityState={{ selected: on }}
                >
                  {/* the tick only where there is room for it beside the label */}
                  {on && !narrow && <Ionicons name="checkmark" size={15} color="white" />}
                  <Text
                    style={[styles.gradeText, narrow && styles.gradeTextNarrow, on && { color: "white" }, !has && !on && { color: C.soft }]}
                    numberOfLines={1}
                  >
                    {tt("sbGrade").replace("{n}", String(g))}
                  </Text>
                </Pressable>
              );
            })}
          </View>

          {/* Chapters */}
          <View style={styles.sectionRow}>
            <Ionicons name="book" size={18} color={C.navy} />
            <Text style={styles.sectionTitle}>{tt("sbChapters")}</Text>
          </View>
          {chapters.length ? (
            <View style={[styles.grid, twoCols && styles.gridTwo]}>
              {chapters.map((c, i) => {
                const done = p ? lessonsDone(p, c.id) : 0;
                const total = c.lessons.length;
                const finished = total > 0 && done >= total;
                const isDrFocus = activeChild?.prescription?.focusChapterIds?.includes(c.id);
                return (
                  <Pressable
                    key={c.id}
                    onPress={() => onOpenChapter(c.id)}
                    style={({ pressed }) => [
                      styles.chapter,
                      twoCols && styles.chapterTwo,
                      isDrFocus && styles.chapterFocus,
                      pressed && { transform: [{ scale: 0.985 }] },
                    ]}
                  >
                    <View style={styles.num}>
                      <Text style={styles.numText}>{i + 1}</Text>
                    </View>
                    <Image source={chapterPic(c, subjectId)} style={styles.chapterPic} resizeMode="contain" />
                    <View style={{ flex: 1, minWidth: 0 }}>
                      <Text style={styles.chapterTitle} numberOfLines={1}>
                        {label(c.title, lang)}
                      </Text>
                      {isDrFocus && (
                        <View style={styles.drBadge}>
                          <Ionicons name="medkit" size={11} color={C.green} />
                          <Text style={styles.drBadgeText}>{rtl ? "بوصفة الطبيب" : "Doctor Prescribed"}</Text>
                        </View>
                      )}
                      <Text style={styles.chapterSub} numberOfLines={1}>
                        {label(c.summary, lang)}
                      </Text>
                      <View style={styles.track}>
                        <View style={[styles.fill, { width: `${total ? (done / total) * 100 : 0}%` }]} />
                      </View>
                      <Text style={styles.count}>
                        {tt("sbLessonsDone").replace("{n}", String(done)).replace("{m}", String(total))}
                      </Text>
                    </View>
                    <View style={[styles.go, finished && { backgroundColor: C.green }]}>
                      <Ionicons
                        name={finished ? "checkmark" : rtl ? "arrow-back" : "arrow-forward"}
                        size={18}
                        color={finished ? "white" : C.green}
                      />
                    </View>
                  </Pressable>
                );
              })}
            </View>
          ) : (
            <View style={styles.empty}>
              <Ionicons name="hourglass-outline" size={26} color={C.soft} />
              <Text style={styles.emptyText}>{tt("sbComingSoon").replace("{n}", String(grade))}</Text>
            </View>
          )}

          <View style={styles.source}>
            <Ionicons name="information-circle-outline" size={16} color={C.soft} />
            <Text style={styles.sourceText}>{tt("sbSource")}</Text>
          </View>
        </ScrollView>
      </SafeAreaView>
    </View>
  );
}

const shadow = {
  shadowColor: "#0b3a82",
  shadowOpacity: 0.07,
  shadowRadius: 14,
  shadowOffset: { width: 0, height: 5 },
  elevation: 2,
};

const styles = StyleSheet.create({
  head: { maxWidth: 1160, alignSelf: "center", width: "100%" },
  body: { paddingBottom: 40, paddingTop: 8, maxWidth: 1160, alignSelf: "center", width: "100%" },

  banner: { borderRadius: 24, overflow: "hidden", padding: 22, justifyContent: "center", marginTop: 6, ...shadow },
  bannerCopy: { zIndex: 1 },
  gradePill: {
    flexDirection: "row",
    alignItems: "center",
    alignSelf: "flex-start",
    gap: 7,
    backgroundColor: "#7ee8a6",
    paddingVertical: 6,
    paddingHorizontal: 14,
    borderRadius: 16,
  },
  gradePillText: { fontSize: 14, fontWeight: "800", color: C.navy },
  bannerTitle: { marginTop: 8, fontSize: 36, lineHeight: 42, fontWeight: "800", color: "white", letterSpacing: -0.6 },
  bannerSub: { marginTop: 6, fontSize: 14.5, lineHeight: 21, color: "rgba(255,255,255,0.9)", maxWidth: 420 },
  startBtn: {
    marginTop: 16,
    alignSelf: "flex-start",
    flexDirection: "row",
    alignItems: "center",
    gap: 8,
    backgroundColor: "white",
    paddingVertical: 11,
    paddingHorizontal: 20,
    borderRadius: 16,
  },
  startText: { color: C.navy, fontSize: 15, fontWeight: "800" },
  artFade: { position: "absolute", left: 0, top: 0, bottom: 0, width: FADE_W },
  artFadeRight: { position: "absolute", right: 0, top: 0, bottom: 0, width: FADE_W },
  // on a phone the picture runs edge to edge under the copy
  artPhone: { marginTop: 18, marginHorizontal: -22, marginBottom: -22 },
  artFadeTop: { position: "absolute", left: 0, right: 0, top: 0, height: 60 },

  sectionRow: { flexDirection: "row", alignItems: "center", gap: 8, marginTop: 24, marginBottom: 12, marginHorizontal: 2 },
  sectionTitle: { fontSize: 16, fontWeight: "800", color: C.navy },

  grades: { flexDirection: "row", gap: 8 },
  gradeChip: {
    flex: 1,
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    gap: 6,
    minHeight: 44,
    borderRadius: 22,
    backgroundColor: C.card,
    borderWidth: 1,
    borderColor: C.line,
    ...shadow,
  },
  gradeChipOn: { backgroundColor: C.blue, borderColor: C.blue },
  gradeText: { fontSize: 13.5, fontWeight: "700", color: C.ink },
  gradeTextNarrow: { fontSize: 12.5 },

  grid: { gap: 14 },
  gridTwo: { flexDirection: "row", flexWrap: "wrap" },
  chapter: {
    flexDirection: "row",
    alignItems: "center",
    gap: 12,
    backgroundColor: C.card,
    borderRadius: 20,
    borderWidth: 1,
    borderColor: C.line,
    padding: 14,
    width: "100%",
    ...shadow,
  },
  chapterTwo: { width: "48.8%" },
  chapterFocus: { borderColor: C.green, backgroundColor: "#f3fcf6" },
  num: {
    alignSelf: "flex-start",
    width: 32,
    height: 32,
    borderRadius: 10,
    backgroundColor: "#e2eefd",
    alignItems: "center",
    justifyContent: "center",
  },
  numText: { fontSize: 14, fontWeight: "800", color: C.navy },
  chapterPic: { width: 60, height: 60 },
  chapterTitle: { fontSize: 16.5, fontWeight: "800", color: C.navy },
  chapterSub: { fontSize: 13, color: C.mid, marginTop: 3 },
  track: { height: 5, borderRadius: 3, backgroundColor: "#e8eef7", marginTop: 10, overflow: "hidden" },
  fill: { height: "100%", borderRadius: 3, backgroundColor: C.blue },
  count: { fontSize: 11.5, color: C.mid, marginTop: 6, fontWeight: "600" },
  go: {
    width: 38,
    height: 38,
    borderRadius: 19,
    backgroundColor: C.greenSoft,
    alignItems: "center",
    justifyContent: "center",
  },
  drBadge: {
    flexDirection: "row",
    alignItems: "center",
    alignSelf: "flex-start",
    gap: 4,
    backgroundColor: C.greenSoft,
    paddingVertical: 2,
    paddingHorizontal: 8,
    borderRadius: 8,
    marginTop: 4,
  },
  drBadgeText: { fontSize: 11, fontWeight: "800", color: C.green },

  empty: {
    alignItems: "center",
    gap: 10,
    backgroundColor: C.card,
    borderRadius: 20,
    borderWidth: 1,
    borderColor: C.line,
    paddingVertical: 32,
    paddingHorizontal: 24,
  },
  emptyText: { fontSize: 14, color: C.mid, textAlign: "center", lineHeight: 20 },
  source: { flexDirection: "row", gap: 8, marginTop: 20, marginHorizontal: 4 },
  sourceText: { flex: 1, fontSize: 12, color: C.soft, lineHeight: 17 },
});
