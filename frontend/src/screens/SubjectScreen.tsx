import { useEffect, useState } from "react";
import { View, Text, Pressable, StyleSheet, ScrollView } from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import { Ionicons } from "@expo/vector-icons";
import { useSettings } from "../context/SettingsContext";
import { t, type TKey, isRTL } from "../modules/i18n";
import { useResponsive } from "../modules/responsive";
import { subjectById, chaptersFor, label, GRADES, type Grade, type SubjectId } from "../modules/curriculum";
import { getProgress, lessonsDone, type ProgressData } from "../modules/progress";
import TopBar from "../components/TopBar";
import { SUBJECT_LOOK } from "../components/subjectLook";
import { colors, type } from "../theme";
import { getActiveProfile } from "../modules/childProfiles";

interface Props {
  subjectId: SubjectId;
  onBack: () => void;
  onOpenChapter: (chapterId: string) => void;
}

export default function SubjectScreen({ subjectId, onBack, onOpenChapter }: Props) {
  const { settings } = useSettings();
  const { isTablet, isLargeTablet } = useResponsive();
  const lang = settings.language;
  const tt = (k: TKey) => t(k, lang);
  const subject = subjectById(subjectId);
  const look = SUBJECT_LOOK[subjectId];
  const activeChild = getActiveProfile();

  const [grade, setGrade] = useState<Grade>(activeChild?.prescription?.assignedGrade ?? 1);
  const [p, setP] = useState<ProgressData | null>(null);
  useEffect(() => {
    getProgress().then((d) => setP({ ...d }));
  }, []);

  const chapters = chaptersFor(subject, grade);
  const completedInGrade = p ? chapters.reduce((sum, chapter) => sum + lessonsDone(p, chapter.id), 0) : 0;
  const lessonsInGrade = chapters.reduce((sum, chapter) => sum + chapter.lessons.length, 0);

  return (
    <View style={{ flex: 1, backgroundColor: colors.bg }}>
      <SafeAreaView style={{ flex: 1 }} edges={["top"]}>
        <View style={[styles.pad, isTablet && styles.headerTablet]}>
          <TopBar title={label(subject.title, lang)} onBack={onBack} />
        </View>

        <ScrollView contentContainerStyle={[styles.pad, styles.body, isTablet && styles.bodyTablet]} showsVerticalScrollIndicator={false}>
          {/* Subject banner */}
          <View style={[styles.banner, !isTablet && styles.bannerMobile, { backgroundColor: colors.deep }]}>
            <View style={[styles.bannerMain, !isTablet && styles.bannerMainMobile]}>
              <View style={[styles.bannerIcon, !isTablet && styles.bannerIconMobile]}>
                <Ionicons name={look.icon} size={30} color={look.tint} />
              </View>
              <View style={styles.bannerCopy}>
                <Text style={styles.bannerOverline}>{tt("sbGrade").replace("{n}", String(grade))}</Text>
                <Text style={styles.bannerTitle} numberOfLines={1} adjustsFontSizeToFit>{label(subject.title, lang)}</Text>
                <Text style={styles.bannerSub}>{tt(look.blurb)}</Text>
              </View>
            </View>
            <View style={[styles.bannerProgress, !isTablet && styles.bannerProgressMobile]}>
              <Text style={[styles.bannerProgressValue, !isTablet && styles.bannerProgressValueMobile]}>{lessonsInGrade ? Math.round((completedInGrade / lessonsInGrade) * 100) : 0}%</Text>
              <Text style={styles.bannerProgressLabel}>{tt("prComplete")}</Text>
            </View>
          </View>

          {/* Grade picker */}
          <Text style={[type.eyebrow, styles.label]}>{tt("sbChooseGrade")}</Text>
          <View style={styles.grades}>
            {GRADES.map((g) => {
              const on = g === grade;
              const has = chaptersFor(subject, g).length > 0;
              return (
                <Pressable key={g} onPress={() => setGrade(g)} style={[styles.gradeChip, on && styles.gradeChipSelected]} accessibilityRole="button" accessibilityState={{ selected: on }}>
                  {isTablet && on && <Ionicons name="checkmark" size={15} color={colors.white} />}
                  <Text style={[styles.gradeText, on && { color: "white" }, !has && !on && { color: colors.textLight }]}>
                    {tt("sbGrade").replace("{n}", String(g))}
                  </Text>
                </Pressable>
              );
            })}
          </View>

          {/* Chapters */}
          <Text style={[type.eyebrow, styles.label]}>{tt("sbChapters")}</Text>
          {chapters.length ? (
            <View style={[styles.chapterGrid, isLargeTablet && styles.chapterGridWide]}>
              {chapters.map((c, i) => {
                const done = p ? lessonsDone(p, c.id) : 0;
                const total = c.lessons.length;
                const isDrFocus = activeChild?.prescription?.focusChapterIds?.includes(c.id);
                return (
                  <Pressable key={c.id} onPress={() => onOpenChapter(c.id)} style={({ pressed }) => [styles.chapter, isLargeTablet && styles.chapterWide, isDrFocus && styles.chapterDrFocus, pressed && styles.chapterPressed]}>
                    <View style={[styles.num, { backgroundColor: look.bg }]}>
                      <Text style={[styles.numText, { color: look.tint }]}>{i + 1}</Text>
                    </View>
                    <View style={{ flex: 1 }}>
                      <View style={{ flexDirection: "row", alignItems: "center", gap: 6, flexWrap: "wrap" }}>
                        <Text style={styles.chapterTitle}>{label(c.title, lang)}</Text>
                        {isDrFocus && (
                          <View style={styles.drBadge}>
                            <Ionicons name="medkit" size={12} color={colors.forest} />
                            <Text style={styles.drBadgeText}>Doctor Prescribed</Text>
                          </View>
                        )}
                      </View>
                      <Text style={styles.chapterSub} numberOfLines={1}>
                        {label(c.summary, lang)}
                      </Text>
                      <View style={styles.track}>
                        <View style={[styles.fill, { width: `${(done / total) * 100}%`, backgroundColor: look.tint }]} />
                      </View>
                      <Text style={styles.count}>{tt("sbLessonsDone").replace("{n}", String(done)).replace("{m}", String(total))}</Text>
                    </View>
                    <View style={[styles.chapterAction, done >= total && styles.chapterActionDone]}>
                      <Ionicons name={done >= total ? "checkmark" : isRTL(lang) ? "arrow-back" : "arrow-forward"} size={17} color={done >= total ? colors.white : colors.forest} />
                    </View>
                  </Pressable>
                );
              })}
            </View>
          ) : (
            <View style={styles.empty}>
              <Ionicons name="hourglass-outline" size={26} color={colors.textLight} />
              <Text style={styles.emptyText}>{tt("sbComingSoon").replace("{n}", String(grade))}</Text>
            </View>
          )}

          <View style={styles.source}>
            <Ionicons name="information-circle-outline" size={16} color={colors.textLight} />
            <Text style={styles.sourceText}>{tt("sbSource")}</Text>
          </View>
        </ScrollView>
      </SafeAreaView>
    </View>
  );
}

const styles = StyleSheet.create({
  pad: { paddingHorizontal: 20 },
  headerTablet: { maxWidth: 1160, alignSelf: "center", width: "100%", paddingHorizontal: 28 },
  body: { paddingBottom: 40, paddingTop: 8 },
  bodyTablet: { maxWidth: 1160, alignSelf: "center", width: "100%", paddingHorizontal: 28 },
  banner: { flexDirection: "row", alignItems: "center", gap: 18, borderRadius: 24, padding: 24, marginTop: 6, minHeight: 148 },
  bannerMobile: { flexDirection: "column", alignItems: "stretch", gap: 16, borderRadius: 22, padding: 20, minHeight: 0 },
  bannerMain: { flexDirection: "row", alignItems: "center", gap: 18, flex: 1, minWidth: 0 },
  bannerMainMobile: { gap: 14 },
  bannerCopy: { flex: 1, minWidth: 0 },
  bannerIcon: { width: 64, height: 64, borderRadius: 20, backgroundColor: "rgba(255,255,255,0.12)", alignItems: "center", justifyContent: "center" },
  bannerIconMobile: { width: 58, height: 58, borderRadius: 18, flexShrink: 0 },
  bannerOverline: { fontSize: 11, fontWeight: "700", color: "rgba(255,255,255,0.66)", textTransform: "uppercase", letterSpacing: 1.2 },
  bannerTitle: { fontSize: 28, fontWeight: "700", color: colors.white, letterSpacing: -0.5, marginTop: 3, flexShrink: 1 },
  bannerSub: { fontSize: 14, color: "rgba(255,255,255,0.78)", marginTop: 4, lineHeight: 20 },
  bannerProgress: { minWidth: 100, alignItems: "flex-end", paddingLeft: 20, borderLeftWidth: 1, borderLeftColor: "rgba(255,255,255,0.2)" },
  bannerProgressMobile: { minWidth: 0, alignItems: "center", justifyContent: "center", flexDirection: "row", gap: 8, paddingLeft: 0, paddingTop: 12, borderLeftWidth: 0, borderTopWidth: 1, borderTopColor: "rgba(255,255,255,0.2)" },
  bannerProgressValue: { fontSize: 30, lineHeight: 35, fontWeight: "700", letterSpacing: -0.5, color: colors.white },
  bannerProgressValueMobile: { fontSize: 22, lineHeight: 26 },
  bannerProgressLabel: { fontSize: 11, fontWeight: "600", color: "rgba(255,255,255,0.7)", marginTop: 3 },
  label: { marginTop: 30, marginBottom: 12, marginHorizontal: 2 },
  grades: { flexDirection: "row", gap: 9 },
  gradeChip: {
    flex: 1,
    alignItems: "center",
    flexDirection: "row",
    justifyContent: "center",
    gap: 6,
    borderRadius: 13,
    borderWidth: 1,
    borderColor: colors.border,
    backgroundColor: colors.card,
    minHeight: 44,
    paddingVertical: 10,
  },
  gradeChipSelected: { backgroundColor: colors.forest, borderColor: colors.forest },
  gradeText: { fontSize: 13, fontWeight: "600", color: colors.textDark },
  chapterGrid: { gap: 12 },
  chapterGridWide: { flexDirection: "row", flexWrap: "wrap" },
  chapter: {
    flexDirection: "row",
    alignItems: "flex-start",
    gap: 14,
    backgroundColor: colors.card,
    borderRadius: 20,
    borderWidth: 1,
    borderColor: colors.border,
    padding: 18,
    minHeight: 126,
    width: "100%",
    shadowColor: "#173a2f",
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.035,
    shadowRadius: 8,
    elevation: 1,
  },
  chapterWide: {
    width: "48%",
    minHeight: 150,
    padding: 20,
  },
  chapterPressed: {
    backgroundColor: colors.forestLight,
    borderColor: colors.forestLight,
  },
  num: { width: 44, height: 44, borderRadius: 15, alignItems: "center", justifyContent: "center" },
  numText: { fontSize: 16, fontWeight: "700" },
  chapterTitle: { fontSize: 16.5, fontWeight: "700", color: colors.textDark, flexShrink: 1 },
  chapterSub: { fontSize: 13, color: colors.textMid, marginTop: 2 },
  track: { height: 5, borderRadius: 3, backgroundColor: colors.cardMuted, marginTop: 12, overflow: "hidden" },
  fill: { height: "100%", borderRadius: 3 },
  count: { fontSize: 11.5, color: colors.textMid, marginTop: 6, fontWeight: "600" },
  chapterAction: { width: 34, height: 34, borderRadius: 12, backgroundColor: colors.forestLight, alignItems: "center", justifyContent: "center" },
  chapterActionDone: { backgroundColor: colors.forest },
  empty: {
    alignItems: "center",
    gap: 10,
    backgroundColor: colors.card,
    borderRadius: 20,
    borderWidth: 1,
    borderColor: colors.border,
    paddingVertical: 32,
    paddingHorizontal: 24,
  },
  source: { flexDirection: "row", gap: 8, marginTop: 20, marginHorizontal: 4 },
  sourceText: { flex: 1, fontSize: 12, color: colors.textLight, lineHeight: 17 },
  emptyText: { fontSize: 14, color: colors.textMid, textAlign: "center", lineHeight: 20 },
  chapterDrFocus: {
    borderColor: colors.forest,
    backgroundColor: colors.forestLight,
  },
  drBadge: {
    flexDirection: "row",
    alignItems: "center",
    gap: 4,
    backgroundColor: "#dcfce7",
    paddingVertical: 2,
    paddingHorizontal: 8,
    borderRadius: 8,
  },
  drBadgeText: {
    fontSize: 11,
    fontWeight: "800",
    color: colors.forest,
  },
});
