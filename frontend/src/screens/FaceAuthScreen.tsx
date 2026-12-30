import React, { useEffect, useState, useRef } from "react";
import {
  View,
  Text,
  StyleSheet,
  Pressable,
  ScrollView,
  Platform,
  ActivityIndicator,
} from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import { Ionicons } from "@expo/vector-icons";
import Logo from "../components/Logo";
import { colors, type, radius } from "../theme";
import FaceScannerView, { type FaceScannerRef } from "../components/FaceScannerView";
import {
  type ChildProfile,
  loadProfiles,
  facesUpToDate,
  getCachedProfiles,
  saveProfile,
  setActiveChild,
  subscribeProfiles,
} from "../modules/childProfiles";
import {
  findMatch,
  generateFeatureVectorFromString,
  SIMILARITY_THRESHOLD,
} from "../modules/faceEngine";
import { isFaceDetectorLoading } from "../modules/faceDetect";
import { isFaceRecognizerLoading } from "../modules/faceRecognizer";
import ChildEnrollmentModal from "../components/ChildEnrollmentModal";
import BlueBackdrop from "../components/BlueBackdrop";
import LanguageToggle from "../components/LanguageToggle";
import { useSettings } from "../context/SettingsContext";
import { speak } from "../modules/tts";
import { useResponsive } from "../modules/responsive";
import { childName } from "../modules/planText";

interface RecognitionResult {
  recognized: boolean;
  matchedChild: ChildProfile | null;
  confidence: number;
}

interface Props {
  onSuccess: (child: ChildProfile) => void;
  onOpenParentSettings?: () => void;
}

export default function FaceAuthScreen({
  onSuccess,
  onOpenParentSettings,
}: Props) {
  const { settings } = useSettings();
  const { isTablet, isLargeTablet, height } = useResponsive();
  // a short phone screen: shrink the camera and spacing so both buttons fit without scrolling
  const short = !isTablet && height < 900;
  const phoneScan = Math.max(160, Math.min(220, Math.round(height - 600)));
  const ar = settings.language === "ar-SA";
  const [profiles, setProfiles] = useState<ChildProfile[]>([]);
  const [analyzing, setAnalyzing] = useState(false);
  const [result, setResult] = useState<RecognitionResult | null>(null);
  const [showAddModal, setShowAddModal] = useState(false);
  const [unrecognizedFace, setUnrecognizedFace] = useState<{ photo?: string; vector?: number[] } | null>(null);
  const [statusMode, setStatusMode] = useState<"scanning" | "analyzing" | "matched" | "newFace" | "error">("scanning");
  const isProcessingRef = useRef(false);
  const unrecogCountRef = useRef(0);
  const hasRedirectedRef = useRef(false);
  const capturedFaceRef = useRef<{ photo?: string; vector?: number[] } | null>(null);
  const unrecogStartRef = useRef<number | null>(null);
  const scannerRef = useRef<FaceScannerRef>(null);
  // no face seen for 5 seconds: tell the child how to help the camera
  const [noFaceHint, setNoFaceHint] = useState(false);
  // the face finder / face model still loading (first open of the web app)
  const [toolsLoading, setToolsLoading] = useState(isFaceDetectorLoading() || isFaceRecognizerLoading());
  const lastFaceRef = useRef(Date.now());
  useEffect(() => {
    const t = setInterval(() => {
      const loading = isFaceDetectorLoading() || isFaceRecognizerLoading();
      setToolsLoading(loading);
      if (loading) lastFaceRef.current = Date.now(); // the 5 s start once it can look
      setNoFaceHint(!loading && Date.now() - lastFaceRef.current > 5000);
    }, 500);
    return () => clearInterval(t);
  }, []);

  const hour = new Date().getHours();
  const greeting = ar
    ? hour < 12
      ? "صباح الخير 👋"
      : "مساء الخير 👋"
    : hour < 12
    ? "Good Morning 👋"
    : hour < 17
    ? "Good Afternoon 👋"
    : "Good Evening 👋";

  const statusTitle =
    statusMode === "analyzing"
      ? ar
        ? "جارٍ تحليل الوجه..."
        : "Analyzing Face..."
      : statusMode === "matched" && result?.matchedChild
      ? ar
        ? `أهلاً بك يا ${childName(result.matchedChild.name, "ar-SA", result.matchedChild.nameAr)}!`
        : `Welcome, ${result.matchedChild.name}!`
      : statusMode === "newFace"
      ? ar
        ? "تم اكتشاف وجه جديد!"
        : "New Face Detected!"
      : toolsLoading
      ? ar
        ? "جارٍ تجهيز الكاميرا..."
        : "Getting the camera ready..."
      : noFaceHint
      ? ar
        ? "اقترب من الكاميرا"
        : "Come closer to the camera"
      : ar
      ? "جارٍ مسح الوجه..."
      : "Scanning Face...";

  const statusSub =
    statusMode === "analyzing"
      ? ar
        ? "جارٍ التحقق من بصمة الوجه..."
        : "Checking face biometrics..."
      : statusMode === "matched" && result
      ? ar
        ? `تطابق ${Math.round(result.confidence * 100)}% • جارٍ تحميل الخطة التعليمية...`
        : `${Math.round(result.confidence * 100)}% Match • Loading learning plan...`
      : statusMode === "newFace"
      ? ar
        ? "جارٍ فتح إعداد ملف الطفل..."
        : "Opening child profile setup..."
      : statusMode === "error"
      ? ar
        ? "جارٍ فحص الوجه..."
        : "Checking face..."
      : toolsLoading
      ? ar
        ? "لحظة واحدة، جارٍ تحميل التعرّف على الوجه"
        : "One moment, loading face recognition"
      : noFaceHint
      ? ar
        ? "انظر مباشرة إلى الكاميرا في مكان مضيء"
        : "Look straight at the camera, in good light"
      : ar
      ? "انظر مباشرة إلى الكاميرا"
      : "Look directly at the camera";

  useEffect(() => {
    loadProfiles().then((list) => {
      setProfiles([...list]);
    });
    const unsub = subscribeProfiles((list) => {
      setProfiles([...list]);
    });
    return unsub;
  }, []);

  // Voice guidance when Face Authentication screen opens
  useEffect(() => {
    const timer = setTimeout(() => {
      speak(
        settings.language === "ar-SA"
          ? "مرحباً بكم في بلوم ليرن. يرجى النظر إلى الكاميرا للتعرف على الوجه."
          : "Welcome to BloomLearn. Look into the camera to scan your face.",
        settings.language || "en-US",
        true
      );
    }, 450);
    return () => clearTimeout(timer);
  }, [settings.language]);

  async function openAddChildWithFace(announce = false) {
    if (hasRedirectedRef.current || showAddModal) return;
    hasRedirectedRef.current = true;
    unrecogCountRef.current = 0;
    // Grab the current live face from the 1st screen if we don't have one yet
    if (!capturedFaceRef.current && scannerRef.current) {
      try {
        await scannerRef.current.capture();
      } catch {}
    }
    setStatusMode("newFace");
    setUnrecognizedFace(capturedFaceRef.current);
    if (announce) {
      speak(
        settings.language === "ar-SA"
          ? "لم يتم التعرف على الوجه. يرجى إضافة تفاصيل الطفل."
          : "Face not recognized. Opening form to add child.",
        settings.language || "en-US",
        true
      );
    }
    setShowAddModal(true);
  }

  // If no face is seen for > 2.5s, reset the unrecognized-face timer so an empty camera never redirects
  useEffect(() => {
    if (showAddModal || result?.recognized || hasRedirectedRef.current) return;
    const id = setInterval(() => {
      if (unrecogStartRef.current && Date.now() - lastFaceRef.current > 2500) {
        unrecogStartRef.current = null;
        capturedFaceRef.current = null;
      }
    }, 500);
    return () => clearInterval(id);
  }, [showAddModal, result?.recognized]);

  async function handleProbeVector(probeVector: number[], photoUri?: string) {
    lastFaceRef.current = Date.now();
    setNoFaceHint(false);
    // Always record the latest face frame so openAddChildWithFace can reuse it
    capturedFaceRef.current = { photo: photoUri, vector: probeVector };
    if (
      isProcessingRef.current ||
      analyzing ||
      result?.recognized ||
      showAddModal ||
      hasRedirectedRef.current
    ) {
      return;
    }
    isProcessingRef.current = true;
    setAnalyzing(true);
    setStatusMode("analyzing");

    try {
      // 100% On-Device mathematical feature vector matching via faceEngine
      let match = findMatch(probeVector, profiles);
      if (!match) {
        // saved faces may still be being re-read with the new face model
        await facesUpToDate();
        match = findMatch(probeVector, getCachedProfiles());
      }

      if (match && match.score >= SIMILARITY_THRESHOLD) {
        unrecogCountRef.current = 0;
        unrecogStartRef.current = null;
        capturedFaceRef.current = null;
        setResult({
          recognized: true,
          matchedChild: match.child,
          confidence: match.score,
        });
        setStatusMode("matched");

        // Spoken audio feedback on successful recognition
        speak(
          settings.language === "ar-SA"
            ? `أهلاً بك يا ${childName(match.child.name, "ar-SA", match.child.nameAr)}! جارٍ تحميل خطتك التعليمية.`
            : `Welcome back, ${match.child.name}! Loading your learning plan.`,
          settings.language || "en-US",
          true
        );

        await setActiveChild(match.child.id);

        setTimeout(() => {
          if (match.child) onSuccess(match.child);
        }, 700);
      } else {
        // A real face IS in front of the camera, but does not match any registered child.
        // Start a 3-second window; if still unrecognized after 3s, open Add Child with this face.
        capturedFaceRef.current = { photo: photoUri, vector: probeVector };
        if (!unrecogStartRef.current) {
          unrecogStartRef.current = Date.now();
          setStatusMode("scanning");
        } else if (Date.now() - unrecogStartRef.current >= 3000) {
          unrecogStartRef.current = null;
          void openAddChildWithFace(true);
        } else {
          setStatusMode("scanning");
        }
      }
    } catch (err) {
      console.warn("[FaceAuth] Error matching:", err);
      setStatusMode("error");
    } finally {
      setAnalyzing(false);
      // Keep isProcessingRef true if redirected to stop any in-flight background probes
      if (!hasRedirectedRef.current) {
        isProcessingRef.current = false;
      }
    }
  }

  function handleEnrollSaved(saved: ChildProfile) {
    setShowAddModal(false);
    setUnrecognizedFace(null);
    unrecogCountRef.current = 0;

    speak(
      settings.language === "ar-SA"
        ? `تم حفظ ملف ${childName(saved.name, "ar-SA", saved.nameAr)} بنجاح! مرحباً بك في بلوم ليرن.`
        : `Child profile saved! Welcome to BloomLearn, ${saved.name}!`,
      settings.language || "en-US",
      true
    );

    const nextList = getCachedProfiles();
    setProfiles([...nextList]);
    setActiveChild(saved.id).then(() => {
      onSuccess(saved);
    });
  }

  async function handleTryDemo() {
    hasRedirectedRef.current = true;
    const now = new Date().toISOString();
    const existing = getCachedProfiles().find((p) => p.id === "demo_user_grade3");
    const demoChild: ChildProfile = existing ?? {
      id: "demo_user_grade3",
      name: "Demo User",
      nameAr: "مستخدم تجريبي",
      age: 8,
      avatarIcon: "person",
      embedding: generateFeatureVectorFromString("bloomlearn_demo_user_grade3"),
      biometricVersion: 2,
      prescription: {
        prescribedBy: "Ms. Fatima (Grade 3 Science Teacher)",
        notes: "Explore Grade 3 Science video lessons, English and Math.",
        assignedSubjects: ["science", "english", "math"],
        assignedGrade: 3,
        focusChapterIds: [],
        dailySentenceGoal: 5,
        speechRate: 0.88,
      },
      createdAt: now,
      updatedAt: now,
    };
    const saved = existing ?? (await saveProfile(demoChild));
    await setActiveChild(saved.id);
    onSuccess(saved);
  }

  // "BloomLearn" in its two colours, and who makes it
  const brand = (big: boolean) => (
    <View style={{ alignItems: big ? "center" : "flex-start" }}>
      <Text style={[styles.brandTitle, !big && styles.brandTitleSmall]}>
        Bloom<Text style={{ color: F.green }}>Learn</Text>
      </Text>
      <Text style={styles.brandBy}>by Hope Bridge Digital</Text>
    </View>
  );

  // the live camera in a ring, with corner marks like a viewfinder
  const scanner = (
    <View style={[styles.ring, isTablet && styles.ringTablet]}>
      <FaceScannerView
        ref={scannerRef}
        circular={true}
        size={isLargeTablet ? 300 : isTablet ? 260 : phoneScan}
        autoScan={!showAddModal && !result?.recognized && !analyzing && !hasRedirectedRef.current}
        isScanning={analyzing}
        onCaptureVector={handleProbeVector}
      />
    </View>
  );

  const status = (
    <View style={[styles.statusCard, isTablet && styles.statusCardTablet, short && { paddingVertical: 10 }]}>
      <View style={[styles.statusIconBadge, isTablet && styles.statusIconBadgeTablet, short && styles.statusIconBadgeShort, result?.recognized && styles.statusIconBadgeSuccess]}>
        <Ionicons
          name={result?.recognized ? "checkmark-circle" : "scan-outline"}
          size={isTablet ? 46 : short ? 20 : 26}
          color={result?.recognized ? F.green : F.blue}
        />
      </View>
      <Text style={[styles.statusTitle, isTablet && styles.statusTitleTablet, result?.recognized && { color: F.green }]}>
        {statusTitle}
      </Text>
      <Text style={[styles.statusSub, isTablet && { fontSize: 16 }]}>{statusSub}</Text>
    </View>
  );

  const actions = (
    <View style={styles.actionsContainer}>
      <Pressable
        onPress={() => void openAddChildWithFace(false)}
        style={({ pressed }) => [styles.primaryActionBtn, isTablet && styles.primaryActionBtnTablet, pressed && { opacity: 0.9 }]}
      >
        <Ionicons name="person-add" size={isTablet ? 22 : 19} color="white" />
        <Text style={[styles.primaryActionText, isTablet && { fontSize: 18 }]}>{ar ? "إضافة طفل" : "Add a Child"}</Text>
      </Pressable>
      {onOpenParentSettings && (
        <Pressable
          onPress={onOpenParentSettings}
          style={({ pressed }) => [styles.parentLinkBtn, isTablet && styles.parentLinkBtnTablet, pressed && { opacity: 0.85 }]}
        >
          <Ionicons name="lock-closed-outline" size={isTablet ? 18 : 16} color={F.navy} />
          <Text style={[styles.parentLinkText, isTablet && { fontSize: 15.5 }]}>
            {ar ? "إعدادات الأهل والمعلم" : "Parent & Teacher Settings"}
          </Text>
        </Pressable>
      )}
      <Pressable
        onPress={() => void handleTryDemo()}
        style={({ pressed }) => [styles.demoBtn, isTablet && styles.demoBtnTablet, pressed && { opacity: 0.88 }]}
      >
        <Ionicons name="play-circle-outline" size={isTablet ? 20 : 18} color={F.green} />
        <Text style={[styles.demoBtnText, isTablet && { fontSize: 15.5 }]}>
          {ar ? "جرّب النسخة التجريبية" : "Try the Demo"}
        </Text>
      </Pressable>
    </View>
  );

  return (
    <View style={styles.background}>
      <BlueBackdrop />
      <SafeAreaView style={{ flex: 1 }} edges={["top", "bottom"]}>
        {isTablet && (
          // tablet top bar: the brand on the left, language and parent settings on the right
          <View style={styles.topBar}>
            <View style={styles.brandPill}>
              <Logo size={42} />
              {brand(false)}
            </View>
            <View style={{ flex: 1 }} />
            <LanguageToggle />
            {onOpenParentSettings && (
              <Pressable onPress={onOpenParentSettings} style={styles.roundBtn} accessibilityLabel={ar ? "إعدادات الأهل والمعلم" : "Parent & Teacher Settings"}>
                <Ionicons name="settings" size={20} color={F.blue} />
              </Pressable>
            )}
          </View>
        )}
        <ScrollView
          contentContainerStyle={[styles.container, isTablet && styles.containerTablet]}
          showsVerticalScrollIndicator={false}
        >
          {isTablet ? (
            <View style={styles.shell}>
              <View style={styles.scanPane}>
                <Logo size={isLargeTablet ? 62 : 54} />
                <Text style={[styles.brandTitle, { marginTop: 8 }]}>BloomLearn</Text>
                <Text style={styles.greeting}>{greeting}</Text>
                <View style={{ marginTop: 18 }}>{scanner}</View>
              </View>
              <View style={styles.actionPane}>
                {status}
                {actions}
              </View>
            </View>
          ) : (
            <View style={[styles.phoneCard, short && { gap: 10 }]}>
              <View style={[styles.header, short && { gap: 2 }]}>
                <Logo size={short ? 40 : 50} />
                {brand(true)}
                <Text style={styles.greeting}>{greeting}</Text>
              </View>
              {scanner}
              {status}
              {actions}
            </View>
          )}
        </ScrollView>
      </SafeAreaView>

      {/* Child Enrollment Modal */}
      <ChildEnrollmentModal
        visible={showAddModal}
        initialPhoto={unrecognizedFace?.photo}
        initialVector={unrecognizedFace?.vector}
        onClose={() => {
          setShowAddModal(false);
          setUnrecognizedFace(null);
          capturedFaceRef.current = null;
          unrecogStartRef.current = null;
          unrecogCountRef.current = 0;
          setStatusMode("scanning");
          setTimeout(() => {
            hasRedirectedRef.current = false;
            isProcessingRef.current = false;
          }, 1500);
        }}
        onSaved={handleEnrollSaved}
        onDelete={async () => {
          const list = await loadProfiles();
          setProfiles([...list]);
        }}
      />
    </View>
  );
}

// the app's bright blue look
const F = { page: "#eef3fa", card: "#ffffff", line: "#e3eaf5", ink: "#0f1f3d", mid: "#5b6b86", navy: "#0b3a82", blue: "#1565d8", green: "#16a34a", teal: "#14b8a6" };
const shadow = {
  shadowColor: "#0b3a82",
  shadowOpacity: 0.08,
  shadowRadius: 16,
  shadowOffset: { width: 0, height: 6 },
  elevation: 3,
};
const CORNER = 26;

const styles = StyleSheet.create({
  background: { flex: 1, backgroundColor: F.page, overflow: "hidden" },
  container: { paddingHorizontal: 16, paddingTop: 10, paddingBottom: 20, alignItems: "center", flexGrow: 1, justifyContent: "center" },
  containerTablet: { paddingHorizontal: 32, paddingVertical: 20 },
  topBar: { flexDirection: "row", alignItems: "center", gap: 12, paddingHorizontal: 28, paddingTop: 14 },
  brandPill: { flexDirection: "row", alignItems: "center", gap: 10, backgroundColor: F.card, paddingVertical: 8, paddingLeft: 10, paddingRight: 18, borderRadius: 30, ...shadow },
  roundBtn: { width: 44, height: 44, borderRadius: 22, backgroundColor: F.card, alignItems: "center", justifyContent: "center", ...shadow },

  phoneCard: { width: "100%", maxWidth: 440, alignItems: "center", gap: 14 },
  header: { alignItems: "center", gap: 4 },
  brandTitle: { fontSize: 30, fontWeight: "900", color: F.navy, letterSpacing: -0.6 },
  brandTitleSmall: { fontSize: 20 },
  brandBy: { fontSize: 11.5, fontWeight: "700", color: F.mid, marginTop: 1 },
  greeting: { fontSize: 16, fontWeight: "700", color: F.navy, marginTop: 6 },

  ring: { padding: 6, borderRadius: 999, borderWidth: 4, borderColor: F.blue, backgroundColor: F.card, ...shadow, shadowOpacity: 0.18, shadowColor: F.blue },
  ringTablet: { borderColor: F.teal, shadowColor: F.teal },
  corner: { position: "absolute", width: CORNER, height: CORNER, borderColor: F.teal },
  cornerTL: { top: "18%", left: "18%", borderTopWidth: 4, borderLeftWidth: 4, borderTopLeftRadius: 6 },
  cornerTR: { top: "18%", right: "18%", borderTopWidth: 4, borderRightWidth: 4, borderTopRightRadius: 6 },
  cornerBL: { bottom: "18%", left: "18%", borderBottomWidth: 4, borderLeftWidth: 4, borderBottomLeftRadius: 6 },
  cornerBR: { bottom: "18%", right: "18%", borderBottomWidth: 4, borderRightWidth: 4, borderBottomRightRadius: 6 },

  statusCard: { width: "100%", alignItems: "center", backgroundColor: F.card, borderRadius: 22, borderWidth: 1, borderColor: F.line, paddingVertical: 14, paddingHorizontal: 18, ...shadow },
  statusCardTablet: { backgroundColor: "transparent", borderWidth: 0, shadowOpacity: 0, elevation: 0, paddingVertical: 0 },
  statusIconBadge: { width: 44, height: 44, borderRadius: 22, backgroundColor: "#e2eefd", alignItems: "center", justifyContent: "center", marginBottom: 6 },
  statusIconBadgeTablet: { width: 96, height: 96, borderRadius: 48, backgroundColor: "#d9f5ec", marginBottom: 14 },
  statusIconBadgeShort: { width: 34, height: 34, borderRadius: 17, marginBottom: 2 },
  statusIconBadgeSuccess: { backgroundColor: "#dcfce7" },
  statusTitle: { fontSize: 20, fontWeight: "900", color: F.navy, textAlign: "center" },
  statusTitleTablet: { fontSize: 30 },
  statusSub: { fontSize: 13.5, color: F.mid, marginTop: 3, textAlign: "center" },

  actionsContainer: { width: "100%", gap: 12, marginTop: 4 },
  primaryActionBtn: { flexDirection: "row", alignItems: "center", justifyContent: "center", gap: 10, backgroundColor: F.blue, paddingVertical: 15, borderRadius: 30, ...shadow, shadowColor: F.blue, shadowOpacity: 0.3 },
  primaryActionBtnTablet: { paddingVertical: 19 },
  primaryActionText: { fontSize: 16, fontWeight: "800", color: "white" },
  parentLinkBtn: { flexDirection: "row", alignItems: "center", justifyContent: "center", gap: 8, paddingVertical: 13, borderRadius: 30, backgroundColor: F.card, borderWidth: 1, borderColor: F.line },
  parentLinkBtnTablet: { paddingVertical: 16, backgroundColor: "#f4f8fd" },
  parentLinkText: { fontSize: 14.5, fontWeight: "700", color: F.navy },
  demoBtn: { flexDirection: "row", alignItems: "center", justifyContent: "center", gap: 8, paddingVertical: 13, borderRadius: 30, backgroundColor: "#e8f8ee", borderWidth: 1.5, borderColor: "#b7ebc9" },
  demoBtnTablet: { paddingVertical: 16 },
  demoBtnText: { fontSize: 14.5, fontWeight: "800", color: F.green },

  shell: { width: "100%", maxWidth: 1100, flexDirection: "row", gap: 16, padding: 14, backgroundColor: F.card, borderRadius: 30, borderWidth: 1, borderColor: F.line, ...shadow },
  scanPane: { flex: 1.1, alignItems: "center", justifyContent: "center", paddingVertical: 28, borderRadius: 24, backgroundColor: "#dcf5ee" },
  actionPane: { flex: 1, justifyContent: "center", paddingHorizontal: 30, paddingVertical: 28, gap: 26, borderRadius: 24, borderWidth: 1, borderColor: F.line },
});
