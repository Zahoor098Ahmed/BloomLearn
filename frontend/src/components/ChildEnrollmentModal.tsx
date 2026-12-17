import React, { useRef, useState, type ReactNode } from "react";
import {
  View,
  Text,
  Modal,
  ScrollView,
  TextInput,
  Pressable,
  StyleSheet,
  Image,
  Alert,
} from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import { Ionicons } from "@expo/vector-icons";
import { colors } from "../theme";
import {
  type ChildProfile,
  type DoctorPrescription,
  saveProfile,
  deleteProfile,
  getCachedProfiles,
} from "../modules/childProfiles";
import { SUBJECT_LIST, type Grade, type SubjectId } from "../modules/curriculum";
import FaceScannerView, { type FaceScannerRef } from "./FaceScannerView";
import {
  generateFeatureVectorFromString,
  mergeEmbeddings,
  findMatch,
  SIMILARITY_THRESHOLD,
} from "../modules/faceEngine";
import { useSettings } from "../context/SettingsContext";
import { speak } from "../modules/tts";
import { useResponsive } from "../modules/responsive";
import BlueBackdrop from "./BlueBackdrop";
import ProfileAvatar from "./ProfileAvatar";
import { arabicName } from "../modules/planText";
import { persistPhoto, removePhoto } from "../modules/photoStore";

interface Props {
  visible: boolean;
  initialProfile?: ChildProfile | null;
  initialPhoto?: string;
  initialVector?: number[];
  onClose: () => void;
  onSaved: (saved: ChildProfile) => void;
  onDelete?: (deletedId: string) => void;
}

const POPULAR_CHAPTERS: { id: string; label: string; labelAr: string; subject: SubjectId }[] = [
  { id: "math-count-5", label: "Math: Counting to 5", labelAr: "الرياضيات: العد حتى 5", subject: "math" },
  { id: "math-add-5", label: "Math: Adding up to 5", labelAr: "الرياضيات: الجمع حتى 5", subject: "math" },
  { id: "math-sub-5", label: "Math: Subtracting within 5", labelAr: "الرياضيات: الطرح ضمن 5", subject: "math" },
  { id: "eng-prepositions", label: "English: Prepositions (in, on, under)", labelAr: "الإنجليزية: حروف الجر (في، على، تحت)", subject: "english" },
  { id: "eng-g1-animals", label: "English: Everyday Animals", labelAr: "الإنجليزية: الحيوانات اليومية", subject: "english" },
  { id: "sci-senses", label: "Science: The 5 Senses", labelAr: "العلوم: الحواس الخمس", subject: "science" },
  { id: "sci-living", label: "Science: Living vs Non-Living", labelAr: "العلوم: الكائنات الحية وغير الحية", subject: "science" },
];

export default function ChildEnrollmentModal({
  visible,
  initialProfile,
  initialPhoto,
  initialVector,
  onClose,
  onSaved,
  onDelete,
}: Props) {
  const { settings } = useSettings();
  const { isLargeTablet } = useResponsive();
  const ar = settings.language === "ar-SA";
  const isEditing = !!initialProfile;

  // Wizard Step: "form" (Name, Age, Doctor details - NO CAMERA) -> "camera" (Single photo snap & conflict check)
  const [step, setStep] = useState<"form" | "camera">("form");

  const [name, setName] = useState(initialProfile?.name ?? "");
  const [nameAr, setNameAr] = useState(initialProfile?.nameAr ?? "");
  const [age, setAge] = useState(String(initialProfile?.age ?? 6));

  // Doctor prescription fields
  const [doctorName, setDoctorName] = useState(
    initialProfile?.prescription?.prescribedBy ?? ""
  );
  const [doctorNotes, setDoctorNotes] = useState(
    initialProfile?.prescription?.notes ?? ""
  );
  const [assignedSubjects, setAssignedSubjects] = useState<SubjectId[]>(
    initialProfile?.prescription?.assignedSubjects ?? ["english", "math"]
  );
  const [assignedGrade, setAssignedGrade] = useState<Grade>(
    initialProfile?.prescription?.assignedGrade ?? 1
  );
  const [focusChapters, setFocusChapters] = useState<string[]>(
    initialProfile?.prescription?.focusChapterIds ?? []
  );
  const [dailyGoal, setDailyGoal] = useState(
    String(initialProfile?.prescription?.dailySentenceGoal ?? 5)
  );

  // Biometric samples & camera state
  const [samples, setSamples] = useState<number[][]>(
    initialProfile?.faceEnrollment?.featureVectors ?? (initialProfile?.embedding ? [initialProfile.embedding] : [])
  );
  const [lastPhoto, setLastPhoto] = useState<string | undefined>(
    initialProfile?.photoUrl || initialProfile?.faceEnrollment?.photoUri
  );
  const [isRetaking, setIsRetaking] = useState(!initialProfile?.photoUrl && !initialProfile?.faceEnrollment?.photoUri);
  const [isSnapping, setIsSnapping] = useState(false);

  const scannerRef = useRef<FaceScannerRef>(null);

  // Synchronize state every time modal opens
  React.useEffect(() => {
    if (visible) {
      setStep("form"); // Always start on the form step (no camera on Step 1)
      if (initialProfile) {
        setName(initialProfile.name || "");
        setNameAr(initialProfile.nameAr || "");
        setAge(String(initialProfile.age || 6));
        setDoctorName(initialProfile.prescription?.prescribedBy || "");
        setDoctorNotes(initialProfile.prescription?.notes || "");
        setAssignedSubjects(initialProfile.prescription?.assignedSubjects || ["english", "math"]);
        setAssignedGrade(initialProfile.prescription?.assignedGrade || 1);
        setFocusChapters(initialProfile.prescription?.focusChapterIds || []);
        setDailyGoal(String(initialProfile.prescription?.dailySentenceGoal || 5));
        const vectors = initialProfile.faceEnrollment?.featureVectors || (initialProfile.embedding ? [initialProfile.embedding] : []);
        setSamples(vectors);
        const photo = initialProfile.photoUrl || initialProfile.faceEnrollment?.photoUri;
        setLastPhoto(photo);
        setIsRetaking(!photo);
      } else {
        setName("");
        setNameAr("");
        setAge("6");
        setDoctorName("");
        setDoctorNotes("");
        setAssignedSubjects(["english", "math"]);
        setAssignedGrade(1);
        setFocusChapters([]);
        setDailyGoal("5");
        setSamples([]);
        setLastPhoto(undefined);
        setIsRetaking(true);
      }
      setIsSnapping(false);
    }
  }, [visible, initialProfile]);

  function toggleSubject(id: SubjectId) {
    if (assignedSubjects.includes(id)) {
      if (assignedSubjects.length === 1) {
        Alert.alert(ar ? "يجب اختيار مادة واحدة على الأقل." : "At least one subject must be assigned.");
        return;
      }
      setAssignedSubjects(assignedSubjects.filter((s) => s !== id));
    } else {
      setAssignedSubjects([...assignedSubjects, id]);
    }
  }

  function toggleChapter(id: string) {
    if (focusChapters.includes(id)) {
      setFocusChapters(focusChapters.filter((c) => c !== id));
    } else {
      setFocusChapters([...focusChapters, id]);
    }
  }

  // Step 1 -> Step 2 validation & transition
  function handleProceedToCamera() {
    const cleanName = name.trim();
    if (!cleanName) {
      Alert.alert(
        ar ? "اسم الطفل مطلوب" : "Child Name Required",
        ar ? "يرجى كتابة اسم الطفل أولاً." : "Please enter the child's name first."
      );
      speak(
        settings.language === "ar-SA"
          ? "يرجى كتابة اسم الطفل أولاً."
          : "Please enter the child's name first.",
        settings.language || "en-US",
        true
      );
      return;
    }

    setStep("camera");
    speak(
      settings.language === "ar-SA"
        ? `الآن التقط صورة وجه ${nameAr.trim() || arabicName(cleanName)}.`
        : `Now take one photo of ${cleanName}'s face.`,
      settings.language || "en-US",
      true
    );
  }

  // 1 single verified photo snap callback (Step 2)
  function handleCaptureSample(vector: number[], photoUri?: string) {
    // 1. Conflict Check: verify this face does NOT already belong to another child
    const existingList = getCachedProfiles();
    const otherChildren = existingList.filter((p) => p.id !== initialProfile?.id);
    const conflict = findMatch(vector, otherChildren);

    if (conflict && conflict.score >= SIMILARITY_THRESHOLD) {
      setIsSnapping(false);
      setIsRetaking(true);
      Alert.alert(
        ar ? "الوجه مسجل بالفعل" : "Face Already Registered",
        ar
          ? `هذا الوجه مسجل بالفعل باسم ${arabicName(conflict.child.nameAr || conflict.child.name)} (تطابق ${Math.round(conflict.score * 100)}%).\n\nيرجى التأكد من أن ${nameAr.trim() || (name.trim() ? arabicName(name.trim()) : "الطفل الجديد")} ينظر إلى الكاميرا.`
          : `This face is already registered to ${conflict.child.name} (${Math.round(conflict.score * 100)}% match).\n\nPlease make sure ${name.trim() || "the new child"} looks at the camera.`,
        [{ text: ar ? "حسناً" : "OK" }]
      );
      speak(
        settings.language === "ar-SA"
          ? `هذا الوجه مسجل بالفعل باسم ${arabicName(conflict.child.nameAr || conflict.child.name)}. يرجى تصوير الطفل الجديد.`
          : `This face already belongs to ${conflict.child.name}. Please scan ${name.trim() || "the new child"}'s face.`,
        settings.language || "en-US",
        true
      );
      return;
    }

    // 2. Single verified photo captured
    setSamples([vector]);
    if (photoUri) setLastPhoto(photoUri);
    setIsRetaking(false);
    setIsSnapping(false);

    speak(
      settings.language === "ar-SA"
        ? "تم التقاط صورة الوجه بنجاح! اضغط على حفظ لإنهاء التسجيل."
        : "Face photo verified successfully! Tap Save to finish.",
      settings.language || "en-US",
      true
    );
  }

  async function triggerSnap() {
    setIsSnapping(true);
    try {
      if (scannerRef.current) {
        await scannerRef.current.capture();
      }
    } finally {
      setTimeout(() => setIsSnapping(false), 1200);
    }
  }

  async function handleDelete() {
    if (!initialProfile) return;
    Alert.alert(
      ar ? "حذف ملف الطفل" : "Delete Child Profile",
      ar ? `هل أنت متأكد من حذف ملف ${initialProfile.nameAr || arabicName(initialProfile.name)}؟` : `Are you sure you want to remove ${initialProfile.name}?`,
      [
        { text: ar ? "إلغاء" : "Cancel", style: "cancel" },
        {
          text: ar ? "حذف" : "Delete",
          style: "destructive",
          onPress: async () => {
            await deleteProfile(initialProfile.id);
            if (onDelete) onDelete(initialProfile.id);
            onClose();
          },
        },
      ]
    );
  }

  async function handleSave() {
    const cleanName = name.trim();
    if (!cleanName) {
      Alert.alert(
        ar ? "اسم الطفل مطلوب" : "Child Name Required",
        ar ? "يرجى كتابة اسم الطفل." : "Please enter child's name."
      );
      speak(
        settings.language === "ar-SA"
          ? "يرجى كتابة اسم الطفل أولاً."
          : "Please enter the child's name first.",
        settings.language || "en-US",
        true
      );
      return;
    }

    let finalSamples = samples;
    if (finalSamples.length === 0) {
      // Guide user to take photo on Step 2
      Alert.alert(
        ar ? "الصورة مطلوبة" : "Photo Required",
        ar ? "يرجى التقاط صورة واحدة لوجه الطفل قبل الحفظ." : "Please take 1 photo of child's face before saving."
      );
      setStep("camera");
      speak(
        settings.language === "ar-SA"
          ? "يرجى التقاط صورة وجه الطفل أولاً."
          : "Please take a photo of child's face first.",
        settings.language || "en-US",
        true
      );
      return;
    } else {
      // Double check face conflict before saving
      const existingList = getCachedProfiles();
      const otherChildren = existingList.filter((p) => p.id !== initialProfile?.id);
      for (const s of finalSamples) {
        const conflict = findMatch(s, otherChildren);
        if (conflict && conflict.score >= SIMILARITY_THRESHOLD) {
          Alert.alert(
            ar ? "تعارض في الوجه" : "Face Conflict",
            ar
              ? `هذا الوجه مسجل بالفعل باسم ${arabicName(conflict.child.nameAr || conflict.child.name)}. لا يمكنك تعيين نفس الوجه لـ ${nameAr.trim() || arabicName(cleanName)}.`
              : `This face is already assigned to ${conflict.child.name}. You cannot assign the same face to ${cleanName}.`
          );
          speak(
            settings.language === "ar-SA"
              ? `هذا الوجه مسجل بالفعل باسم ${arabicName(conflict.child.nameAr || conflict.child.name)}.`
              : `This face already belongs to ${conflict.child.name}. You cannot assign it to ${cleanName}.`,
            settings.language || "en-US",
            true
          );
          return;
        }
      }
    }

    // Merge photo into averaged, unit-normalized 128D embedding
    const mergedEmbedding = mergeEmbeddings(finalSamples);

    const prescription: DoctorPrescription = {
      prescribedBy: doctorName.trim() || "Parent / Doctor Plan",
      notes:
        doctorNotes.trim() ||
        `Doctor prescribed personalized ${assignedSubjects.join(", ")} content for Grade ${assignedGrade}.`,
      assignedSubjects,
      assignedGrade,
      focusChapterIds: focusChapters,
      dailySentenceGoal: Math.max(1, Number(dailyGoal) || 5),
      speechRate: 0.88,
    };

    // keep the photo in the app's own folder (the camera's cache copy can be cleared by the phone)
    const childId = initialProfile?.id ?? `child_${Date.now()}_${Math.random().toString(36).slice(2, 6)}`;
    const oldPhoto = initialProfile?.photoUrl || initialProfile?.faceEnrollment?.photoUri;
    const keptPhoto = await persistPhoto(lastPhoto, childId);
    if (oldPhoto && oldPhoto !== keptPhoto) removePhoto(oldPhoto);

    const profileToSave: ChildProfile = {
      id: childId,
      name: cleanName,
      nameAr: nameAr.trim() || undefined,
      age: Math.max(2, Number(age) || 5),
      avatarIcon: "person",
      photoUrl: keptPhoto,
      embedding: mergedEmbedding,
      biometricVersion: 2,
      prescription,
      faceEnrollment: {
        enrolledAt: new Date().toISOString(),
        photoUri: keptPhoto,
        featureVectors: finalSamples,
      },
      createdAt: initialProfile?.createdAt ?? new Date().toISOString(),
      updatedAt: new Date().toISOString(),
    };

    const saved = await saveProfile(profileToSave);
    onSaved(saved);
    onClose();
  }

  return (
    <Modal visible={visible} animationType="slide" presentationStyle="pageSheet" onRequestClose={onClose}>
      <SafeAreaView style={styles.sheetContainer} edges={["top", "bottom"]}>
        <BlueBackdrop />
        {/* Top bar: close / back · title · next / save */}
        <View style={[styles.header, isLargeTablet && styles.headerWide]}>
          {step === "camera" ? (
            <Pressable onPress={() => setStep("form")} style={styles.iconBtn} hitSlop={10} accessibilityLabel={ar ? "العودة إلى البيانات" : "Back to details"}>
              <Ionicons name={ar ? "arrow-forward" : "arrow-back"} size={20} color={colors.textDark} />
            </Pressable>
          ) : (
            <Pressable onPress={onClose} style={styles.iconBtn} hitSlop={10} accessibilityLabel={ar ? "إغلاق" : "Close"}>
              <Ionicons name="close" size={20} color={colors.textDark} />
            </Pressable>
          )}

          <View style={{ flex: 1, alignItems: "center" }}>
            <Text style={styles.headerTitle}>
              {isEditing ? (ar ? "تعديل ملف الطفل" : "Edit child") : ar ? "إضافة طفل" : "Add a child"}
            </Text>
            <Text style={styles.headerSub}>
              {step === "form"
                ? ar
                  ? "الخطوة 1 من 2 · بيانات الطفل"
                  : "Step 1 of 2 · Child details"
                : ar
                ? "الخطوة 2 من 2 · صورة الوجه"
                : "Step 2 of 2 · Face photo"}
            </Text>
          </View>

          {(step === "camera" && samples.length > 0) || (step === "form" && isEditing && samples.length > 0) ? (
            <Pressable onPress={handleSave} style={styles.headerPill} hitSlop={8}>
              <Ionicons name="checkmark" size={16} color="white" />
              <Text style={styles.headerPillText}>{ar ? "حفظ" : "Save"}</Text>
            </Pressable>
          ) : step === "form" ? (
            <Pressable onPress={handleProceedToCamera} style={styles.headerPill} hitSlop={8}>
              <Text style={styles.headerPillText}>{ar ? "التالي" : "Next"}</Text>
              <Ionicons name={ar ? "arrow-back" : "arrow-forward"} size={16} color="white" />
            </Pressable>
          ) : (
            <View style={{ width: 40 }} />
          )}
        </View>

        {/* Stepper: two numbered steps joined by a progress line */}
        <View style={[styles.stepper, isLargeTablet && styles.stepperWide]}>
          <Pressable onPress={() => setStep("form")} style={styles.stepItem}>
            <View style={[styles.stepDot, styles.stepDotOn]}>
              {step === "camera" ? (
                <Ionicons name="checkmark" size={15} color="white" />
              ) : (
                <Text style={styles.stepDotText}>1</Text>
              )}
            </View>
            <Text style={[styles.stepLabel, styles.stepLabelOn]}>{ar ? "بيانات الطفل" : "Child details"}</Text>
          </Pressable>

          <View style={styles.stepLine}>
            <View style={[styles.stepLineFill, step === "camera" && { width: "100%" }]} />
          </View>

          <Pressable
            onPress={() => (name.trim() ? setStep("camera") : handleProceedToCamera())}
            style={styles.stepItem}
          >
            <View style={[styles.stepDot, (step === "camera" || samples.length > 0) && styles.stepDotOn]}>
              {step !== "camera" && samples.length > 0 ? (
                <Ionicons name="checkmark" size={15} color="white" />
              ) : (
                <Text style={[styles.stepDotText, step !== "camera" && samples.length === 0 && { color: colors.textMid }]}>
                  2
                </Text>
              )}
            </View>
            <Text style={[styles.stepLabel, step === "camera" && styles.stepLabelOn]}>{ar ? "صورة الوجه" : "Face photo"}</Text>
          </Pressable>
        </View>

        {/* STEP 1: FORM ONLY (NO CAMERA / NO IMAGE OPTION HERE) */}
        {step === "form" ? (
          <>
          <FormLayout wide={isLargeTablet}>
          <FormColumn wide={isLargeTablet}>
            {/* Child profile: a live preview, then avatar, name, age and daily goal */}
            <View style={[styles.card, isLargeTablet && styles.profileCardWide]}>
              <View style={styles.hero}>
                <ProfileAvatar uri={lastPhoto} size={72} backgroundColor={colors.card} borderColor={"#1565d8"} borderWidth={3} />
                <View style={{ flex: 1 }}>
                  <Text style={styles.heroName} numberOfLines={1}>
                    {ar ? nameAr.trim() || (name.trim() ? arabicName(name.trim()) : "طفل جديد") : name.trim() || "New child"}
                  </Text>
                  <Text style={styles.heroMeta}>
                    {ar
                      ? `العمر ${Math.max(2, Number(age) || 6)} · ${Math.max(1, Number(dailyGoal) || 5)} جمل يومياً`
                      : `Age ${Math.max(2, Number(age) || 6)} · ${Math.max(1, Number(dailyGoal) || 5)} sentences a day`}
                  </Text>
                </View>
              </View>

              <View style={styles.photoNotice}>
                <View style={styles.photoNoticeIcon}>
                  <Ionicons name={lastPhoto ? "checkmark" : "camera-outline"} size={19} color={"#1565d8"} />
                </View>
                <View style={{ flex: 1 }}>
                  <Text style={styles.photoNoticeTitle}>
                    {lastPhoto
                      ? ar
                        ? "صورة الملف الشخصي جاهزة"
                        : "Real profile photo ready"
                      : ar
                      ? "استخدم صورة حقيقية لطفلك"
                      : "Use your child's real photo"}
                  </Text>
                  <Text style={styles.photoNoticeBody}>
                    {lastPhoto
                      ? ar
                        ? "ستُستخدم هذه الصورة للتعرف على ملف الطفل."
                        : "This photo will identify the profile."
                      : ar
                      ? "التقط الصورة في الخطوة 2. ستُستخدم كصورة الملف الشخصي للطفل."
                      : "Take the photo in step 2. It will be used as the child's profile image."}
                  </Text>
                </View>
              </View>

              <Text style={styles.fieldLabel}>
                {ar ? "اسم الطفل " : "Child's name "}
                <Text style={{ color: colors.danger }}>*</Text>
              </Text>
              <View style={styles.inputWrap}>
                <Ionicons name="person-outline" size={18} color={colors.textLight} />
                <TextInput
                  value={name}
                  onChangeText={setName}
                  placeholder={ar ? "مثال: سارة أو أحمد" : "e.g. Sara or Ahmed"}
                  placeholderTextColor={colors.textLight}
                  style={[styles.inputField, ar && { textAlign: "right" }]}
                />
              </View>

              <Text style={styles.fieldLabel}>{ar ? "الاسم بالعربية (اختياري)" : "Name in Arabic (optional)"}</Text>
              <View style={styles.inputWrap}>
                <Ionicons name="language-outline" size={18} color={colors.textLight} />
                <TextInput
                  value={nameAr}
                  onChangeText={setNameAr}
                  placeholder={name.trim() ? arabicName(name.trim()) : ar ? "مثال: ظهور" : "e.g. ظهور"}
                  placeholderTextColor={colors.textLight}
                  style={[styles.inputField, { textAlign: "right", writingDirection: "rtl" }]}
                />
              </View>

              <View style={styles.inputRow}>
                <View style={{ flex: 1 }}>
                  <Text style={styles.fieldLabel}>{ar ? "العمر" : "Age"}</Text>
                  <Stepper value={age} onChange={setAge} min={2} max={14} unit={ar ? "سنوات" : "years"} />
                </View>
                <View style={{ flex: 1 }}>
                  <Text style={styles.fieldLabel}>{ar ? "الهدف اليومي" : "Daily goal"}</Text>
                  <Stepper value={dailyGoal} onChange={setDailyGoal} min={1} max={30} unit={ar ? "جمل" : "sentences"} />
                </View>
              </View>
            </View>
          </FormColumn>

          <FormColumn wide={isLargeTablet}>
            {/* Doctor / therapist plan */}
            <View style={[styles.card, isLargeTablet && styles.planCardWide]}>
              <View style={styles.sectionHead}>
                <View style={styles.sectionIcon}>
                  <Ionicons name="medkit" size={18} color={"#1565d8"} />
                </View>
                <View style={{ flex: 1 }}>
                  <Text style={styles.sectionTitle}>{ar ? "خطة الطبيب / الأخصائي" : "Doctor / therapist plan"}</Text>
                  <Text style={styles.sectionSub}>
                    {ar ? "ما يتعلمه هذا الطفل، وإرشادات الأخصائي." : "What this child learns, and the specialist's guidance."}
                  </Text>
                </View>
              </View>
              <View style={styles.privacyPill}>
                <Ionicons name="lock-closed" size={12} color={"#0b3a82"} />
                <Text style={styles.privacyPillText}>
                  {ar ? "خاصة بهذا الطفل · لا يراها الإخوة" : "Private to this child · siblings don't see it"}
                </Text>
              </View>

              <Text style={styles.fieldLabel}>{ar ? "اسم الطبيب / الأخصائي" : "Doctor / specialist name"}</Text>
              <View style={styles.inputWrap}>
                <Ionicons name="medical-outline" size={18} color={colors.textLight} />
                <TextInput
                  value={doctorName}
                  onChangeText={setDoctorName}
                  placeholder={ar ? "مثال: د. فاطمة (علاج النطق والإدراك)" : "e.g. Dr. Fatima (Speech & Cognitive Therapy)"}
                  placeholderTextColor={colors.textLight}
                  style={[styles.inputField, ar && { textAlign: "right" }]}
                />
              </View>

              <Text style={styles.fieldLabel}>{ar ? "ملاحظات وتوجيهات طبية" : "Clinical notes / guidance"}</Text>
              <View style={[styles.inputWrap, { alignItems: "flex-start", paddingVertical: 10 }]}>
                <Ionicons name="document-text-outline" size={18} color={colors.textLight} style={{ marginTop: 2 }} />
                <TextInput
                  value={doctorNotes}
                  onChangeText={setDoctorNotes}
                  multiline
                  numberOfLines={3}
                  placeholder={
                    ar
                      ? "مثال: التركيز على العد والأشياء المرئية للتطوير الحسي."
                      : "e.g. Focus on counting and visual objects for sensory development."
                  }
                  placeholderTextColor={colors.textLight}
                  style={[styles.inputField, { minHeight: 64, textAlignVertical: "top", paddingVertical: 0 }, ar && { textAlign: "right" }]}
                />
              </View>

              <Text style={styles.fieldLabel}>{ar ? "المواد" : "Subjects"}</Text>
              <View style={styles.subjectRow}>
                {SUBJECT_LIST.map((s) => {
                  const checked = assignedSubjects.includes(s.id);
                  const icon = s.id === "english" ? "book" : s.id === "math" ? "calculator" : "flask";
                  return (
                    <Pressable
                      key={s.id}
                      onPress={() => toggleSubject(s.id)}
                      style={[styles.subjectCard, checked && styles.subjectCardOn]}
                      accessibilityRole="checkbox"
                      accessibilityState={{ checked }}
                    >
                      <View style={[styles.subjectIcon, checked && styles.subjectIconOn]}>
                        <Ionicons name={icon} size={20} color={checked ? "white" : "#1565d8"} />
                      </View>
                      <Text style={[styles.subjectName, checked && { color: "#0b3a82" }]}>{ar ? s.title.ar : s.title.en}</Text>
                      <Ionicons
                        name={checked ? "checkmark-circle" : "ellipse-outline"}
                        size={18}
                        color={checked ? "#1565d8" : colors.textLight}
                        style={styles.subjectCheck}
                      />
                    </Pressable>
                  );
                })}
              </View>

              <Text style={styles.fieldLabel}>{ar ? "الصف" : "Grade"}</Text>
              <View style={styles.segment}>
                {([1, 2, 3, 4, 5] as Grade[]).map((g) => {
                  const on = assignedGrade === g;
                  return (
                    <Pressable key={g} onPress={() => setAssignedGrade(g)} style={[styles.segmentItem, on && styles.segmentItemOn]}>
                      <Text style={[styles.segmentText, on && styles.segmentTextOn]}>{ar ? `الصف ${g}` : `Grade ${g}`}</Text>
                    </Pressable>
                  );
                })}
              </View>

              <Text style={styles.fieldLabel}>{ar ? "فصول التركيز" : "Focus chapters"}</Text>
              <Text style={styles.fieldHint}>{ar ? "مميزة بعلامة ★ للطفل." : "Marked with a ★ for the child."}</Text>
              <View style={styles.chapterWrap}>
                {POPULAR_CHAPTERS.filter((c) => assignedSubjects.includes(c.subject)).map((c) => {
                  const on = focusChapters.includes(c.id);
                  return (
                    <Pressable key={c.id} onPress={() => toggleChapter(c.id)} style={[styles.chapterChip, on && styles.chapterChipOn]}>
                      <Ionicons name={on ? "star" : "star-outline"} size={14} color={on ? colors.yellowDeep : colors.textLight} />
                      <Text style={[styles.chapterChipText, on && { color: colors.textDark, fontWeight: "700" }]}>
                        {ar ? c.labelAr : c.label}
                      </Text>
                    </Pressable>
                  );
                })}
              </View>
            </View>

            {isEditing && (
              <Pressable onPress={handleDelete} style={styles.bottomDeleteBtn}>
                <Ionicons name="trash-outline" size={18} color="#dc2626" />
                <Text style={styles.bottomDeleteText}>{ar ? "حذف ملف هذا الطفل" : "Delete this child profile"}</Text>
              </Pressable>
            )}
          </FormColumn>
          </FormLayout>
          {/* stays in view while the form scrolls */}
          <View style={[styles.footer, isLargeTablet && styles.footerWide]}>
            <Pressable
              onPress={isEditing && samples.length > 0 ? handleSave : handleProceedToCamera}
              style={({ pressed }) => [styles.footerBtn, isLargeTablet && styles.footerBtnWide, pressed && { opacity: 0.9 }]}
            >
              <Text style={styles.footerBtnText}>
                {isEditing && samples.length > 0
                  ? ar
                    ? "حفظ التغييرات"
                    : "Save changes"
                  : ar
                  ? "التالي: التقط صورة الوجه"
                  : "Next: take a face photo"}
              </Text>
              <Ionicons
                name={isEditing && samples.length > 0 ? "checkmark" : ar ? "arrow-back" : "arrow-forward"}
                size={20}
                color="white"
              />
            </Pressable>
          </View>
          </>
        ) : (
          /* STEP 2: CAMERA STEP (1 SINGLE PHOTO SNAP + CONFLICT CHECK) */
          <ScrollView
            contentContainerStyle={[styles.scrollBody, isLargeTablet && styles.cameraBodyWide]}
            showsVerticalScrollIndicator={false}
          >
            <View style={styles.card}>
              <View style={styles.cardTitleRow}>
                <View style={styles.stepNum}>
                  <Ionicons name="camera" size={14} color="white" />
                </View>
                <View style={{ flex: 1 }}>
                  <Text style={styles.cardHeader}>
                    {ar ? `التقط صورة واحدة لـ ${nameAr.trim() || (name.trim() ? arabicName(name.trim()) : "الطفل")}` : `Take 1 Photo of ${name.trim() || "Child"}`}
                  </Text>
                  <Text style={styles.cardSub}>
                    {ar
                      ? "ضع وجه الطفل داخل الإطار الدائري. سيتم رفض وجه أي طفل آخر."
                      : "Align child's face in the circular frame. Sibling or other child's face will be rejected."}
                  </Text>
                </View>
              </View>

              {/* Circular Camera or Photo Preview */}
              <View style={styles.cameraBoxCenter}>
                {lastPhoto && !isRetaking && samples.length > 0 ? (
                  <View style={styles.photoPreviewWrapper}>
                    <Image source={{ uri: lastPhoto }} style={styles.photoPreviewImage} />
                    <View style={styles.checkPill}>
                      <Ionicons name="checkmark-circle" size={18} color="#15803d" />
                      <Text style={styles.checkPillText}>{ar ? "تم تسجيل الوجه" : "Face Enrolled"}</Text>
                    </View>
                  </View>
                ) : (
                  <View style={styles.circularScannerWrapper}>
                    <FaceScannerView
                      ref={scannerRef}
                      circular={true}
                      size={220}
                      autoScan={false}
                      isScanning={isSnapping}
                      onCaptureVector={handleCaptureSample}
                    />
                  </View>
                )}
              </View>

              {/* Action Buttons: Snap / Retake */}
              {lastPhoto && !isRetaking && samples.length > 0 ? (
                <View style={{ alignItems: "center", gap: 12, marginTop: 10 }}>
                  <View style={styles.verifiedCard}>
                    <Ionicons name="shield-checkmark" size={20} color={"#1565d8"} />
                    <View style={{ flex: 1 }}>
                      <Text style={styles.verifiedCardTitle}>
                        {ar ? `بصمة الوجه جاهزة لـ ${name.trim()}` : `Biometrics Ready for ${name.trim()}`}
                      </Text>
                      <Text style={styles.verifiedCardSub}>
                        {ar ? "الوجه فريد وتم التحقق منه على الجهاز." : "Face is unique and verified on-device."}
                      </Text>
                    </View>
                  </View>

                  <Pressable
                    onPress={() => {
                      setIsRetaking(true);
                      setSamples([]);
                    }}
                    style={({ pressed }) => [styles.secondaryBtn, pressed && { opacity: 0.8 }]}
                  >
                    <Ionicons name="camera-reverse" size={17} color={"#0b3a82"} />
                    <Text style={styles.secondaryBtnText}>{ar ? "إعادة التقاط الصورة" : "Retake Photo"}</Text>
                  </Pressable>
                </View>
              ) : (
                <View style={{ alignItems: "center", marginTop: 14 }}>
                  <Pressable
                    onPress={triggerSnap}
                    disabled={isSnapping}
                    style={({ pressed }) => [
                      styles.primarySnapBtn,
                      isSnapping && { opacity: 0.6 },
                      pressed && { opacity: 0.88 },
                    ]}
                  >
                    <Ionicons name="camera" size={22} color="white" />
                    <Text style={styles.primarySnapBtnText}>
                      {isSnapping
                        ? ar
                          ? "جارٍ الالتقاط..."
                          : "Capturing..."
                        : ar
                        ? `التقاط وجه ${name.trim() || "الطفل"}`
                        : `Snap ${name.trim() || "Child"}'s Face`}
                    </Text>
                  </Pressable>
                  <Text style={styles.cameraTipText}>
                    {ar
                      ? `وجّه الكاميرا نحو ${name.trim() || "الطفل"} واضغط على التقاط مرة واحدة.`
                      : `Hold camera in front of ${name.trim() || "the child"} and tap Snap once.`}
                  </Text>
                </View>
              )}
            </View>

            {/* Bottom Final Save Button */}
            {samples.length > 0 ? (
              <Pressable onPress={handleSave} style={styles.bottomSaveBtn}>
                <Ionicons name="checkmark-circle" size={22} color="white" />
                <Text style={styles.bottomSaveText}>{ar ? "حفظ وإضافة ملف الطفل" : "Save & Add Child Profile"}</Text>
              </Pressable>
            ) : (
              <View style={styles.bottomSnapHintBtn}>
                <Ionicons name="camera-outline" size={20} color={colors.textLight} />
                <Text style={styles.bottomSnapHintText}>
                  {ar ? "يرجى التقاط صورة واحدة أعلاه للإنهاء" : "Please snap 1 photo above to finish"}
                </Text>
              </View>
            )}

            <Pressable onPress={() => setStep("form")} style={styles.bottomBackBtn}>
              <Ionicons name={ar ? "arrow-forward" : "arrow-back"} size={18} color={"#0b3a82"} />
              <Text style={styles.bottomBackText}>{ar ? "العودة إلى بيانات الطفل" : "Back to Child Details"}</Text>
            </Pressable>
          </ScrollView>
        )}
      </SafeAreaView>
    </Modal>
  );
}

/** A number with − and + buttons (age, daily goal): easier than typing on a phone. */
function FormLayout({ wide, children }: { wide: boolean; children: ReactNode }) {
  if (wide) return <View style={styles.formColumnsWide}>{children}</View>;
  return (
    <ScrollView
      style={{ flex: 1 }}
      contentContainerStyle={styles.scrollBody}
      showsVerticalScrollIndicator={false}
      keyboardShouldPersistTaps="handled"
    >
      {children}
    </ScrollView>
  );
}

function FormColumn({ wide, children }: { wide: boolean; children: ReactNode }) {
  if (!wide) return <View style={styles.formColumnMobile}>{children}</View>;
  return (
    <ScrollView
      style={styles.formColumnWide}
      contentContainerStyle={styles.formColumnContent}
      showsVerticalScrollIndicator
      nestedScrollEnabled
      keyboardShouldPersistTaps="handled"
    >
      {children}
    </ScrollView>
  );
}

function Stepper({
  value,
  onChange,
  min,
  max,
  unit,
}: {
  value: string;
  onChange: (v: string) => void;
  min: number;
  max: number;
  unit: string;
}) {
  const n = Math.min(max, Math.max(min, Number(value) || min));
  return (
    <View style={styles.stepperBox}>
      <Pressable
        onPress={() => onChange(String(Math.max(min, n - 1)))}
        disabled={n <= min}
        style={[styles.stepperBtn, n <= min && { opacity: 0.35 }]}
        accessibilityLabel={`Less ${unit}`}
      >
        <Ionicons name="remove" size={18} color={"#0b3a82"} />
      </Pressable>
      <View style={{ alignItems: "center", flex: 1 }}>
        <Text style={styles.stepperValue}>{n}</Text>
        <Text style={styles.stepperUnit}>{unit}</Text>
      </View>
      <Pressable
        onPress={() => onChange(String(Math.min(max, n + 1)))}
        disabled={n >= max}
        style={[styles.stepperBtn, n >= max && { opacity: 0.35 }]}
        accessibilityLabel={`More ${unit}`}
      >
        <Ionicons name="add" size={18} color={"#0b3a82"} />
      </Pressable>
    </View>
  );
}

const shadow = {
  shadowColor: "#1f4437",
  shadowOpacity: 0.07,
  shadowRadius: 14,
  shadowOffset: { width: 0, height: 4 },
  elevation: 2,
};

const styles = StyleSheet.create({
  sheetContainer: {
    flex: 1,
    backgroundColor: "#eef3fa",
    overflow: "hidden",
  },
  header: {
    flexDirection: "row",
    alignItems: "center",
    gap: 12,
    paddingHorizontal: 18,
    paddingTop: 12,
    paddingBottom: 6,
    maxWidth: 600,
    width: "100%",
    alignSelf: "center",
  },
  headerWide: { maxWidth: 1120, paddingHorizontal: 28, paddingTop: 18, paddingBottom: 10 },
  iconBtn: {
    width: 40,
    height: 40,
    borderRadius: 20,
    backgroundColor: colors.card,
    borderWidth: 1,
    borderColor: colors.border,
    alignItems: "center",
    justifyContent: "center",
  },
  headerSub: { fontSize: 12, color: colors.textMid, marginTop: 2, fontWeight: "600" },
  headerPill: {
    flexDirection: "row",
    alignItems: "center",
    gap: 6,
    backgroundColor: "#1565d8",
    paddingVertical: 9,
    paddingHorizontal: 16,
    borderRadius: 20,
  },
  headerPillText: { color: "white", fontWeight: "800", fontSize: 14 },
  stepper: {
    flexDirection: "row",
    alignItems: "center",
    gap: 10,
    paddingHorizontal: 28,
    paddingTop: 10,
    paddingBottom: 14,
    maxWidth: 600,
    width: "100%",
    alignSelf: "center",
  },
  stepperWide: { maxWidth: 900, paddingTop: 12, paddingBottom: 18 },
  stepItem: { alignItems: "center", gap: 6, minWidth: 84 },
  stepDot: {
    width: 30,
    height: 30,
    borderRadius: 15,
    backgroundColor: colors.cardMuted,
    borderWidth: 1,
    borderColor: colors.border,
    alignItems: "center",
    justifyContent: "center",
  },
  stepDotOn: { backgroundColor: "#1565d8", borderColor: "#1565d8" },
  stepDotText: { color: "white", fontSize: 13, fontWeight: "800" },
  stepLabel: { fontSize: 12, fontWeight: "700", color: colors.textLight },
  stepLabelOn: { color: "#0b3a82" },
  stepLine: { flex: 1, height: 4, borderRadius: 2, backgroundColor: colors.border, marginBottom: 20, overflow: "hidden" },
  stepLineFill: { width: "50%", height: "100%", backgroundColor: "#1565d8" },
  hero: {
    flexDirection: "row",
    alignItems: "center",
    gap: 14,
    padding: 14,
    marginBottom: 4,
    borderRadius: 18,
    backgroundColor: "#e2eefd",
  },
  heroName: { fontSize: 20, fontWeight: "800", color: "#0b3a82" },
  heroMeta: { fontSize: 13, color: colors.textMid, marginTop: 3, fontWeight: "600" },
  photoNotice: { flexDirection: "row", alignItems: "center", gap: 11, padding: 12, marginTop: 8, marginBottom: 2, borderRadius: 16, backgroundColor: "#e2eefd" },
  photoNoticeIcon: { width: 38, height: 38, borderRadius: 13, backgroundColor: colors.card, alignItems: "center", justifyContent: "center" },
  photoNoticeTitle: { fontSize: 13.5, fontWeight: "700", color: "#0b3a82" },
  photoNoticeBody: { fontSize: 12, lineHeight: 17, color: colors.textMid, marginTop: 2 },
  fieldLabel: { fontSize: 13, fontWeight: "800", color: colors.textDark, marginTop: 16, marginBottom: 8 },
  fieldHint: { fontSize: 12, color: colors.textMid, marginTop: -4, marginBottom: 8 },
  inputWrap: {
    flexDirection: "row",
    alignItems: "center",
    gap: 10,
    backgroundColor: "#eef3fa",
    borderRadius: 14,
    borderWidth: 1,
    borderColor: colors.border,
    paddingHorizontal: 14,
    minHeight: 50,
  },
  inputField: { flex: 1, fontSize: 15, color: colors.textDark, paddingVertical: 12 },
  stepperBox: {
    flexDirection: "row",
    alignItems: "center",
    backgroundColor: "#eef3fa",
    borderRadius: 14,
    borderWidth: 1,
    borderColor: colors.border,
    padding: 5,
    minHeight: 54,
  },
  stepperBtn: {
    width: 40,
    height: 40,
    borderRadius: 12,
    backgroundColor: colors.card,
    borderWidth: 1,
    borderColor: colors.border,
    alignItems: "center",
    justifyContent: "center",
  },
  stepperValue: { fontSize: 18, fontWeight: "800", color: colors.textDark },
  stepperUnit: { fontSize: 11, color: colors.textMid, fontWeight: "600" },
  sectionHead: { flexDirection: "row", alignItems: "center", gap: 12 },
  sectionIcon: {
    width: 42,
    height: 42,
    borderRadius: 13,
    backgroundColor: "#e2eefd",
    alignItems: "center",
    justifyContent: "center",
  },
  sectionTitle: { fontSize: 17, fontWeight: "800", color: colors.textDark },
  sectionSub: { fontSize: 12.5, color: colors.textMid, marginTop: 2, lineHeight: 17 },
  privacyPill: {
    flexDirection: "row",
    alignItems: "center",
    alignSelf: "flex-start",
    gap: 6,
    marginTop: 12,
    paddingVertical: 5,
    paddingHorizontal: 10,
    borderRadius: 12,
    backgroundColor: "#e2eefd",
  },
  privacyPillText: { fontSize: 11.5, fontWeight: "700", color: "#0b3a82" },
  subjectCard: {
    flex: 1,
    alignItems: "center",
    gap: 8,
    paddingVertical: 14,
    borderRadius: 16,
    backgroundColor: "#eef3fa",
    borderWidth: 1.5,
    borderColor: colors.border,
  },
  subjectCardOn: { backgroundColor: "#e2eefd", borderColor: "#1565d8" },
  subjectIcon: {
    width: 40,
    height: 40,
    borderRadius: 20,
    backgroundColor: colors.card,
    alignItems: "center",
    justifyContent: "center",
  },
  subjectIconOn: { backgroundColor: "#1565d8" },
  subjectName: { fontSize: 13.5, fontWeight: "800", color: colors.textMid },
  subjectCheck: { position: "absolute", top: 8, right: 8 },
  segment: {
    flexDirection: "row",
    backgroundColor: "#eef3fa",
    borderRadius: 14,
    borderWidth: 1,
    borderColor: colors.border,
    padding: 4,
    gap: 4,
  },
  segmentItem: { flex: 1, alignItems: "center", paddingVertical: 9, borderRadius: 10 },
  segmentItemOn: { backgroundColor: "#1565d8" },
  segmentText: { fontSize: 12.5, fontWeight: "700", color: colors.textMid },
  segmentTextOn: { color: "white", fontWeight: "800" },
  chapterWrap: { flexDirection: "row", flexWrap: "wrap", gap: 8 },
  chapterChip: {
    flexDirection: "row",
    alignItems: "center",
    gap: 6,
    paddingVertical: 8,
    paddingHorizontal: 12,
    borderRadius: 18,
    backgroundColor: "#eef3fa",
    borderWidth: 1,
    borderColor: colors.border,
  },
  chapterChipOn: { backgroundColor: colors.yellow, borderColor: colors.yellowDeep },
  chapterChipText: { fontSize: 12.5, color: colors.textMid, fontWeight: "600" },
  footer: {
    paddingHorizontal: 16,
    paddingTop: 10,
    paddingBottom: 14,
    backgroundColor: "transparent",
    shadowColor: "#173a2f",
    shadowOffset: { width: 0, height: -3 },
    shadowOpacity: 0.045,
    shadowRadius: 10,
    elevation: 3,
  },
  footerWide: { paddingHorizontal: 28, paddingTop: 12, paddingBottom: 18, alignItems: "center" },
  footerBtn: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    gap: 10,
    backgroundColor: "#1565d8",
    paddingVertical: 16,
    borderRadius: 30,
    maxWidth: 568,
    shadowColor: "#1565d8",
    shadowOpacity: 0.3,
    shadowRadius: 14,
    shadowOffset: { width: 0, height: 6 },
    elevation: 4,
    width: "100%",
    alignSelf: "center",
  },
  footerBtnText: { color: "white", fontSize: 16, fontWeight: "800" },
  footerBtnWide: { maxWidth: 720 },
  closeBtn: {
    padding: 6,
  },
  backBtn: {
    flexDirection: "row",
    alignItems: "center",
    gap: 4,
    padding: 6,
  },
  backBtnText: {
    fontSize: 14,
    fontWeight: "700",
    color: colors.textDark,
  },
  headerTitle: {
    fontSize: 18,
    fontWeight: "800",
    color: colors.textDark,
  },
  saveBtn: {
    backgroundColor: "#1565d8",
    paddingVertical: 7,
    paddingHorizontal: 16,
    borderRadius: 14,
  },
  saveBtnText: {
    color: "white",
    fontWeight: "800",
    fontSize: 14,
  },
  nextPillBtn: {
    backgroundColor: "#1565d8",
    paddingVertical: 7,
    paddingHorizontal: 14,
    borderRadius: 14,
  },
  nextPillText: {
    color: "white",
    fontWeight: "800",
    fontSize: 13.5,
  },
  wizardStepper: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    gap: 12,
    paddingVertical: 10,
    backgroundColor: colors.card,
    borderBottomWidth: 1,
    borderBottomColor: colors.border,
    maxWidth: 600,
    width: "100%",
    alignSelf: "center",
  },
  stepTab: {
    flexDirection: "row",
    alignItems: "center",
    gap: 8,
    paddingVertical: 4,
    paddingHorizontal: 8,
    borderRadius: 12,
  },
  stepTabActive: {
    backgroundColor: "#e2eefd",
  },
  stepBadge: {
    width: 22,
    height: 22,
    borderRadius: 11,
    alignItems: "center",
    justifyContent: "center",
  },
  stepBadgeActive: {
    backgroundColor: "#1565d8",
  },
  stepBadgeDone: {
    backgroundColor: "#1565d8",
  },
  stepBadgeInactive: {
    backgroundColor: colors.border,
  },
  stepBadgeText: {
    color: "white",
    fontSize: 12,
    fontWeight: "800",
  },
  stepTabText: {
    fontSize: 13,
    fontWeight: "600",
    color: colors.textLight,
  },
  stepTabTextActive: {
    color: "#0b3a82",
    fontWeight: "800",
  },
  scrollBody: {
    padding: 16,
    paddingBottom: 112,
    gap: 16,
    maxWidth: 600,
    width: "100%",
    alignSelf: "center",
  },
  formColumnsWide: { flex: 1, flexDirection: "row", alignItems: "stretch", gap: 16, maxWidth: 1120, width: "100%", alignSelf: "center", paddingHorizontal: 28, paddingTop: 16, paddingBottom: 14, minHeight: 0 },
  formColumnMobile: { width: "100%" },
  // each column is just its cards on the blue page (no box around the box)
  formColumnWide: { flex: 1, minWidth: 0 },
  formColumnContent: { gap: 14, padding: 4, paddingBottom: 24 },
  cameraBodyWide: { maxWidth: 900, paddingBottom: 32 },
  profileCardWide: { width: "100%" },
  planCardWide: { width: "100%" },
  card: {
    backgroundColor: colors.card,
    borderRadius: 24,
    padding: 18,
    borderWidth: 1,
    borderColor: colors.border,
    ...shadow,
  },
  cardTitleRow: {
    flexDirection: "row",
    alignItems: "flex-start",
    gap: 10,
    marginBottom: 10,
  },
  stepNum: {
    width: 28,
    height: 28,
    borderRadius: 14,
    backgroundColor: "#1565d8",
    alignItems: "center",
    justifyContent: "center",
  },
  cardHeader: {
    fontSize: 16.5,
    fontWeight: "800",
    color: colors.textDark,
  },
  cardSub: {
    fontSize: 12.5,
    color: colors.textMid,
    marginTop: 2,
    lineHeight: 17,
  },
  cameraBoxCenter: {
    alignItems: "center",
    justifyContent: "center",
    marginVertical: 12,
  },
  circularScannerWrapper: {
    alignItems: "center",
    justifyContent: "center",
  },
  photoPreviewWrapper: {
    width: 220,
    height: 220,
    borderRadius: 110,
    borderWidth: 4,
    borderColor: "#1565d8",
    overflow: "hidden",
    position: "relative",
    backgroundColor: "#162820",
    alignItems: "center",
    justifyContent: "center",
  },
  photoPreviewImage: {
    width: "100%",
    height: "100%",
    resizeMode: "cover",
  },
  checkPill: {
    position: "absolute",
    bottom: 12,
    flexDirection: "row",
    alignItems: "center",
    gap: 5,
    backgroundColor: "rgba(255, 255, 255, 0.95)",
    paddingVertical: 5,
    paddingHorizontal: 12,
    borderRadius: 16,
    shadowColor: "#000",
    shadowOpacity: 0.15,
    shadowRadius: 4,
  },
  checkPillText: {
    fontSize: 12,
    fontWeight: "800",
    color: "#1565d8",
  },
  verifiedCard: {
    flexDirection: "row",
    alignItems: "center",
    gap: 10,
    backgroundColor: "#e2eefd",
    borderWidth: 1,
    borderColor: "#a3d9b8",
    paddingVertical: 10,
    paddingHorizontal: 16,
    borderRadius: 16,
    width: "100%",
  },
  verifiedCardTitle: {
    fontSize: 13.5,
    fontWeight: "800",
    color: "#0b3a82",
  },
  verifiedCardSub: {
    fontSize: 12,
    color: colors.textMid,
    marginTop: 2,
  },
  primarySnapBtn: {
    flexDirection: "row",
    alignItems: "center",
    gap: 8,
    backgroundColor: "#1565d8",
    paddingVertical: 14,
    paddingHorizontal: 28,
    borderRadius: 24,
    shadowColor: "#1565d8",
    shadowOpacity: 0.25,
    shadowRadius: 6,
    elevation: 3,
  },
  primarySnapBtnText: {
    color: "white",
    fontSize: 15.5,
    fontWeight: "800",
  },
  cameraTipText: {
    fontSize: 12.5,
    color: colors.textMid,
    marginTop: 8,
    textAlign: "center",
  },
  secondaryBtn: {
    flexDirection: "row",
    alignItems: "center",
    gap: 6,
    backgroundColor: colors.cardMuted,
    paddingVertical: 9,
    paddingHorizontal: 16,
    borderRadius: 18,
    borderWidth: 1,
    borderColor: colors.border,
  },
  secondaryBtnText: {
    fontSize: 13,
    fontWeight: "700",
    color: "#0b3a82",
  },
  inputGroup: {
    marginTop: 10,
  },
  inputRow: {
    flexDirection: "row",
    gap: 12,
  },
  inputLabel: {
    fontSize: 13,
    fontWeight: "700",
    color: colors.textMid,
    marginBottom: 6,
  },
  textInput: {
    backgroundColor: colors.card,
    borderRadius: 14,
    borderWidth: 1,
    borderColor: colors.border,
    paddingHorizontal: 14,
    paddingVertical: 10,
    fontSize: 14.5,
    color: colors.textDark,
  },
  subjectRow: {
    flexDirection: "row",
    gap: 10,
    marginTop: 4,
  },
  subjectChip: {
    flex: 1,
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    gap: 6,
    paddingVertical: 11,
    borderRadius: 14,
    backgroundColor: colors.card,
    borderWidth: 1.5,
    borderColor: colors.border,
  },
  subjectChipActive: {
    backgroundColor: "#1565d8",
    borderColor: "#1565d8",
  },
  subjectChipText: {
    fontSize: 13,
    fontWeight: "700",
    color: colors.textDark,
  },
  gradeRow: {
    flexDirection: "row",
    gap: 8,
    marginTop: 4,
  },
  gradeBtn: {
    flex: 1,
    alignItems: "center",
    justifyContent: "center",
    paddingVertical: 10,
    borderRadius: 12,
    backgroundColor: colors.card,
    borderWidth: 1,
    borderColor: colors.border,
  },
  gradeBtnActive: {
    backgroundColor: "#1565d8",
    borderColor: "#1565d8",
  },
  gradeBtnText: {
    fontSize: 12.5,
    fontWeight: "700",
    color: colors.textDark,
  },
  chapterPick: {
    flexDirection: "row",
    alignItems: "center",
    gap: 10,
    padding: 11,
    borderRadius: 12,
    backgroundColor: colors.card,
    borderWidth: 1,
    borderColor: colors.border,
  },
  chapterPickOn: {
    backgroundColor: colors.yellow,
    borderColor: colors.yellowDeep,
  },
  chapterPickText: {
    fontSize: 13,
    color: colors.textMid,
    flex: 1,
  },
  bottomNextBtn: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    gap: 10,
    backgroundColor: "#1565d8",
    paddingVertical: 16,
    borderRadius: 22,
    marginTop: 8,
    shadowColor: "#1565d8",
    shadowOpacity: 0.25,
    shadowRadius: 8,
    elevation: 3,
  },
  bottomNextText: {
    color: "white",
    fontSize: 16,
    fontWeight: "800",
  },
  bottomSaveBtn: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    gap: 10,
    backgroundColor: "#1565d8",
    paddingVertical: 16,
    borderRadius: 22,
    marginTop: 8,
    shadowColor: "#1565d8",
    shadowOpacity: 0.25,
    shadowRadius: 8,
    elevation: 3,
  },
  bottomSaveText: {
    color: "white",
    fontSize: 16,
    fontWeight: "800",
  },
  bottomSnapHintBtn: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    gap: 8,
    backgroundColor: colors.cardMuted,
    borderWidth: 1,
    borderColor: colors.border,
    paddingVertical: 14,
    borderRadius: 20,
    marginTop: 8,
  },
  bottomSnapHintText: {
    color: colors.textMid,
    fontSize: 14,
    fontWeight: "600",
  },
  bottomBackBtn: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    gap: 6,
    paddingVertical: 10,
    marginTop: 4,
  },
  bottomBackText: {
    color: "#0b3a82",
    fontSize: 14,
    fontWeight: "700",
  },
  bottomDeleteBtn: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    gap: 8,
    backgroundColor: "#fef2f2",
    borderWidth: 1,
    borderColor: "#fecaca",
    paddingVertical: 14,
    borderRadius: 20,
    marginTop: 4,
  },
  bottomDeleteText: {
    color: "#dc2626",
    fontSize: 14.5,
    fontWeight: "800",
  },
});
