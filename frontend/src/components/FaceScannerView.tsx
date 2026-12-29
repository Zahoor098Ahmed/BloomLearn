import React, { useEffect, useRef, useState, forwardRef, useImperativeHandle } from "react";
import {
  View,
  Text,
  StyleSheet,
  Pressable,
  Animated,
  Platform,
  ActivityIndicator,
} from "react-native";
import { Ionicons } from "@expo/vector-icons";
import { CameraView, useCameraPermissions } from "expo-camera";
import { colors } from "../theme";
import {
  extractEmbeddingFromGrayscale,
  captureEmbedding,
  warmUpFaceRecognizer,
  generateFeatureVectorFromString,
} from "../modules/faceEngine";
import { useSettings } from "../context/SettingsContext";
import { warmUpFaceDetector } from "../modules/faceDetect";

export interface FaceScannerRef {
  capture: () => Promise<void>;
  flipCamera: () => void;
}

interface Props {
  onCaptureVector: (vector: number[], photoUri?: string) => void;
  statusText?: string;
  isScanning?: boolean;
  autoScan?: boolean;
  actionLabel?: string;
  circular?: boolean;
  size?: number;
}

const FaceScannerView = forwardRef<FaceScannerRef, Props>(function FaceScannerView(
  {
    onCaptureVector,
    statusText,
    isScanning = false,
    autoScan = true,
    actionLabel,
    circular = false,
    size = 240,
  },
  ref
) {
  const ar = useSettings().settings.language === "ar-SA";
  const [permission, requestPermission] = useCameraPermissions();
  const [cameraFacing, setCameraFacing] = useState<"front" | "back">("front");
  const [ready, setReady] = useState(false);

  const nativeCameraRef = useRef<any>(null);
  const webVideoRef = useRef<HTMLVideoElement | null>(null);
  const webCanvasRef = useRef<HTMLCanvasElement | null>(null);
  const webStreamRef = useRef<MediaStream | null>(null);

  // Animated laser scanning line
  const scanAnim = useRef(new Animated.Value(0)).current;

  useEffect(() => {
    Animated.loop(
      Animated.sequence([
        Animated.timing(scanAnim, {
          toValue: 1,
          duration: 1600,
          useNativeDriver: true,
        }),
        Animated.timing(scanAnim, {
          toValue: 0,
          duration: 1600,
          useNativeDriver: true,
        }),
      ])
    ).start();
  }, [scanAnim]);

  // Web camera setup using native HTML5 getUserMedia
  useEffect(() => {
    if (Platform.OS !== "web") return;

    let mounted = true;
    async function startWebCamera() {
      try {
        if (!navigator.mediaDevices?.getUserMedia) return;
        const stream = await navigator.mediaDevices.getUserMedia({
          video: {
            facingMode: cameraFacing === "front" ? "user" : "environment",
            // a sharper picture: the face has more pixels when the child sits back
            width: { ideal: 1280 },
            height: { ideal: 720 },
          },
          audio: false,
        });

        if (!mounted) {
          stream.getTracks().forEach((t) => t.stop());
          return;
        }

        webStreamRef.current = stream;
        if (webVideoRef.current) {
          webVideoRef.current.srcObject = stream;
          webVideoRef.current.play().catch(() => {});
        }
        setReady(true);
      } catch (err) {
        console.warn("[FaceScanner] Web camera access failed:", err);
      }
    }

    startWebCamera();

    return () => {
      mounted = false;
      if (webStreamRef.current) {
        webStreamRef.current.getTracks().forEach((t) => t.stop());
        webStreamRef.current = null;
      }
    };
  }, [cameraFacing]);

  // Native camera: wait for onCameraReady (again after a flip). The timer is
  // only a fallback for a device that never fires it — a photo taken before
  // the camera is ready fails with "Failed to capture image".
  useEffect(() => {
    if (Platform.OS !== "web") {
      setReady(false);
      const t = setTimeout(() => setReady(true), 3000);
      return () => clearTimeout(t);
    }
  }, [cameraFacing]);

  // load the face finder while the camera starts, so the first scan is quick
  useEffect(() => {
    warmUpFaceDetector();
    warmUpFaceRecognizer();
    warmUpFaceRecognizer();
  }, []);

  // one photo at a time: overlapping takePictureAsync calls fail on Android
  const capturingRef = useRef(false);
  const failuresRef = useRef(0);

  // Frame capture & feature descriptor generation (100% on-device faceEngine)
  // one browser frame: a preview photo plus the face print
  async function captureWeb() {
    if (!webVideoRef.current) return;
    const video = webVideoRef.current;
    if (!video.videoWidth || !video.videoHeight) return;

    const minDim = Math.min(video.videoWidth, video.videoHeight);
    const sx = Math.max(0, (video.videoWidth - minDim) / 2);
    const sy = Math.max(0, (video.videoHeight - minDim) / 2);

    // 1. High-resolution canvas for crisp photo preview (240x240)
    const previewCanvas = document.createElement("canvas");
    previewCanvas.width = 240;
    previewCanvas.height = 240;
    const pCtx = previewCanvas.getContext("2d");
    if (pCtx) {
      pCtx.drawImage(video, sx, sy, minDim, minDim, 0, 0, 240, 240);
    }
    const photoDataUrl = previewCanvas.toDataURL("image/jpeg", 0.85);

    // 2. The whole frame goes to the face engine: it finds the face first, so the
    //    child is recognised whether they stand close or further away
    const frame = webCanvasRef.current || document.createElement("canvas");
    webCanvasRef.current = frame;
    frame.width = video.videoWidth;
    frame.height = video.videoHeight;
    const fCtx = frame.getContext("2d");
    if (!fCtx) return;
    fCtx.drawImage(video, 0, 0);
    const vector = await captureEmbedding(frame.toDataURL("image/jpeg", 0.92));
    if (!vector) return; // no face in view (or a blank wall): try again on the next scan

    onCaptureVector(vector, photoDataUrl);
  }

  async function captureNow() {
    if (Platform.OS === "web") {
      // finding the face takes a moment: never run two at once
      if (capturingRef.current) return;
      capturingRef.current = true;
      try {
        await captureWeb();
      } finally {
        capturingRef.current = false;
      }
      return;
    }

    // Native CameraView
    if (nativeCameraRef.current && !capturingRef.current) {
      capturingRef.current = true;
      try {
        const photo = await nativeCameraRef.current.takePictureAsync({
          quality: 0.6,
          skipProcessing: false,
          shutterSound: false, // it scans every second — no clicking
        });
        failuresRef.current = 0;
        if (photo?.uri) {
          // a full camera photo is ~12 megapixels: finding and reading the
          // face on a 720px copy is several times faster and just as good
          const { manipulateAsync, SaveFormat } = await import("expo-image-manipulator");
          const small = photo.width > 720
            ? await manipulateAsync(photo.uri, [{ resize: { width: 720 } }], { format: SaveFormat.JPEG, compress: 0.9 })
            : photo;
          const vector = await captureEmbedding(small.uri, {
            width: small.width,
            height: small.height,
          });
          if (vector) {
            onCaptureVector(vector, photo.uri);
          }
        }
      } catch (err) {
        // log the first failure only, not one line every 1.5s
        if (failuresRef.current++ === 0) console.warn("[FaceScanner] Native capture error:", err);
      } finally {
        capturingRef.current = false;
      }
    }
  }

  // Auto scan interval
  useEffect(() => {
    if (!autoScan || !ready || isScanning) return;
    captureNow(); // first look straight away, then every second
    const timer = setInterval(() => {
      if (!isScanning) {
        captureNow();
      }
    }, 1000); // a scan takes well under a second
    return () => clearInterval(timer);
  }, [autoScan, ready, isScanning]);

  useImperativeHandle(ref, () => ({
    capture: captureNow,
    flipCamera: () => setCameraFacing((c) => (c === "front" ? "back" : "front")),
  }));

  const travelRange = circular ? size / 2 - 15 : 110;
  const translateY = scanAnim.interpolate({
    inputRange: [0, 1],
    outputRange: [-travelRange, travelRange],
  });

  if (Platform.OS !== "web" && !permission?.granted) {
    return (
      <View style={[styles.permissionBox, circular && { width: size, height: size, borderRadius: size / 2 }]}>
        <Ionicons name="camera-outline" size={32} color={"#1565d8"} />
        {!circular && (
          <>
            <Text style={styles.permTitle}>{ar ? "مطلوب إذن الكاميرا" : "Camera Permission Required"}</Text>
            <Text style={styles.permSub}>
              {ar ? "نحتاج إلى الكاميرا للتعرّف على وجه الطفل وتحميل خطة المعلم الخاصة به." : "Camera access is needed to recognize child faces and load their teacher plans."}
            </Text>
          </>
        )}
        <Pressable onPress={() => requestPermission()} style={[styles.permBtn, circular && { marginTop: 8, paddingVertical: 8, paddingHorizontal: 16 }]}>
          <Text style={styles.permBtnText}>{ar ? "السماح بالكاميرا" : "Allow Camera"}</Text>
        </Pressable>
      </View>
    );
  }

  // Circular view mode as shown in user's screenshot
  if (circular) {
    return (
      <View style={[styles.circleContainer, { width: size, height: size, borderRadius: size / 2 }]}>
        {/* Live Camera View */}
        {Platform.OS === "web" ? (
          <View style={StyleSheet.absoluteFill}>
            <video
              ref={webVideoRef}
              autoPlay
              playsInline
              muted
              style={{
                width: "100%",
                height: "100%",
                objectFit: "cover",
                transform: cameraFacing === "front" ? "scaleX(-1)" : "none",
              }}
            />
          </View>
        ) : (
          <CameraView
            ref={nativeCameraRef}
            facing={cameraFacing}
            style={StyleSheet.absoluteFill}
            onCameraReady={() => setReady(true)}
          />
        )}

        {/* Circular Overlay with Reticle & Laser Beam */}
        <View style={styles.circleOverlay}>
          {/* Inner Dashed Reticle */}
          <View style={[styles.innerCircleReticle, { width: size * 0.78, height: size * 0.78, borderRadius: (size * 0.78) / 2 }]} />

          {/* Animated Neon Green Laser Line */}
          <Animated.View style={[styles.circleScanLine, { transform: [{ translateY }] }]} />

          {/* Flip camera button */}
          <Pressable
            onPress={() => setCameraFacing((c) => (c === "front" ? "back" : "front"))}
            style={styles.circleFlipBtn}
            hitSlop={8}
            accessibilityLabel={ar ? "تبديل الكاميرا" : "Flip camera"}
          >
            <Ionicons name="camera-reverse-outline" size={17} color="white" />
          </Pressable>
        </View>
      </View>
    );
  }

  // Standard Rectangular Container (used inside Enrollment modal)
  return (
    <View style={styles.container}>
      {Platform.OS === "web" ? (
        <View style={styles.cameraFrame}>
          <video
            ref={webVideoRef}
            autoPlay
            playsInline
            muted
            style={{
              width: "100%",
              height: "100%",
              objectFit: "cover",
              transform: cameraFacing === "front" ? "scaleX(-1)" : "none",
            }}
          />
        </View>
      ) : (
        <CameraView
          ref={nativeCameraRef}
          facing={cameraFacing}
          style={StyleSheet.absoluteFill}
          onCameraReady={() => setReady(true)}
        />
      )}

      <View style={styles.overlay}>
        <View style={styles.ovalTarget}>
          <Animated.View style={[styles.scanLine, { transform: [{ translateY }] }]} />
          <View style={[styles.corner, styles.cornerTL]} />
          <View style={[styles.corner, styles.cornerTR]} />
          <View style={[styles.corner, styles.cornerBL]} />
          <View style={[styles.corner, styles.cornerBR]} />
        </View>

        <View style={styles.statusBadge}>
          {isScanning && <ActivityIndicator size="small" color="#fff" style={{ marginRight: 6 }} />}
          <Text style={styles.statusText}>{statusText || (ar ? "ضع الوجه داخل الإطار" : "Align face inside the oval")}</Text>
        </View>

        <View style={styles.controlsRow}>
          <Pressable
            onPress={() => setCameraFacing((c) => (c === "front" ? "back" : "front"))}
            style={styles.iconCircle}
            accessibilityLabel={ar ? "تبديل الكاميرا" : "Flip camera"}
          >
            <Ionicons name="camera-reverse-outline" size={22} color="white" />
          </Pressable>

          <Pressable
            onPress={captureNow}
            disabled={isScanning}
            style={({ pressed }) => [
              styles.captureBtn,
              isScanning && { opacity: 0.6 },
              pressed && { opacity: 0.85 },
            ]}
          >
            <Ionicons name="scan" size={20} color={"#1565d8"} />
            <Text style={styles.captureBtnText}>{actionLabel ?? (ar ? "امسح الوجه" : "Scan Face")}</Text>
          </Pressable>
        </View>
      </View>
    </View>
  );
});

export default FaceScannerView;

const styles = StyleSheet.create({
  circleContainer: {
    alignSelf: "center",
    borderWidth: 4,
    borderColor: "#1565d8",
    overflow: "hidden",
    position: "relative",
    backgroundColor: "#162820",
    shadowColor: "#1565d8",
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.3,
    shadowRadius: 10,
    elevation: 4,
  },
  circleOverlay: {
    ...StyleSheet.absoluteFill,
    alignItems: "center",
    justifyContent: "center",
    backgroundColor: "rgba(0, 0, 0, 0.12)",
  },
  innerCircleReticle: {
    borderWidth: 1.5,
    borderColor: "rgba(219, 232, 251, 0.85)",
    borderStyle: "dashed",
    position: "absolute",
  },
  circleScanLine: {
    width: "100%",
    height: 3,
    backgroundColor: "#34d399",
    shadowColor: "#34d399",
    shadowOffset: { width: 0, height: 0 },
    shadowOpacity: 0.95,
    shadowRadius: 8,
  },
  circleFlipBtn: {
    position: "absolute",
    top: 14,
    right: 18,
    width: 32,
    height: 32,
    borderRadius: 16,
    backgroundColor: "rgba(0, 0, 0, 0.5)",
    alignItems: "center",
    justifyContent: "center",
  },
  container: {
    width: "100%",
    height: 340,
    borderRadius: 24,
    overflow: "hidden",
    backgroundColor: "#111",
    position: "relative",
  },
  cameraFrame: {
    width: "100%",
    height: "100%",
    overflow: "hidden",
    backgroundColor: "#1c1c1e",
  },
  overlay: {
    ...StyleSheet.absoluteFill,
    backgroundColor: "rgba(0, 0, 0, 0.32)",
    alignItems: "center",
    justifyContent: "space-between",
    paddingVertical: 16,
    paddingHorizontal: 16,
  },
  ovalTarget: {
    width: 190,
    height: 230,
    borderRadius: 95,
    borderWidth: 2,
    borderColor: "rgba(255, 255, 255, 0.85)",
    borderStyle: "dashed",
    alignItems: "center",
    justifyContent: "center",
    marginTop: 8,
    overflow: "hidden",
    position: "relative",
  },
  scanLine: {
    width: "100%",
    height: 3,
    backgroundColor: "#10b981",
    shadowColor: "#10b981",
    shadowOffset: { width: 0, height: 0 },
    shadowOpacity: 0.9,
    shadowRadius: 8,
  },
  corner: {
    position: "absolute",
    width: 16,
    height: 16,
    borderColor: "#10b981",
  },
  cornerTL: { top: 10, left: 20, borderTopWidth: 3, borderLeftWidth: 3 },
  cornerTR: { top: 10, right: 20, borderTopWidth: 3, borderRightWidth: 3 },
  cornerBL: { bottom: 10, left: 20, borderBottomWidth: 3, borderLeftWidth: 3 },
  cornerBR: { bottom: 10, right: 20, borderBottomWidth: 3, borderRightWidth: 3 },
  statusBadge: {
    flexDirection: "row",
    alignItems: "center",
    backgroundColor: "rgba(0, 0, 0, 0.72)",
    paddingVertical: 6,
    paddingHorizontal: 16,
    borderRadius: 20,
    borderWidth: 1,
    borderColor: "rgba(255, 255, 255, 0.15)",
  },
  statusText: {
    color: "white",
    fontSize: 13,
    fontWeight: "700",
  },
  controlsRow: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    gap: 14,
    width: "100%",
  },
  iconCircle: {
    width: 42,
    height: 42,
    borderRadius: 21,
    backgroundColor: "rgba(0, 0, 0, 0.55)",
    alignItems: "center",
    justifyContent: "center",
  },
  captureBtn: {
    flexDirection: "row",
    alignItems: "center",
    gap: 8,
    backgroundColor: "white",
    paddingVertical: 10,
    paddingHorizontal: 20,
    borderRadius: 20,
  },
  captureBtnText: {
    color: "#1565d8",
    fontSize: 14,
    fontWeight: "800",
  },
  permissionBox: {
    height: 280,
    borderRadius: 24,
    backgroundColor: colors.card,
    alignItems: "center",
    justifyContent: "center",
    padding: 24,
    borderWidth: 1,
    borderColor: colors.border,
  },
  permTitle: {
    fontSize: 16,
    fontWeight: "800",
    color: colors.textDark,
    marginTop: 10,
  },
  permSub: {
    fontSize: 12.5,
    color: colors.textMid,
    textAlign: "center",
    marginTop: 5,
    lineHeight: 17,
  },
  permBtn: {
    marginTop: 16,
    backgroundColor: "#1565d8",
    paddingVertical: 11,
    paddingHorizontal: 22,
    borderRadius: 14,
  },
  permBtnText: {
    color: "white",
    fontWeight: "800",
    fontSize: 14,
  },
});
