import { useEffect, useRef, useState } from "react";
import { Pressable, StyleSheet, Text, View } from "react-native";
import { Ionicons } from "@expo/vector-icons";
import { useEventListener } from "expo";
import { useVideoPlayer, VideoView } from "expo-video";
import { colors } from "../theme";
import { useSettings } from "../context/SettingsContext";

/**
 * A lesson's clip in the picture box. It starts by itself as soon as it has
 * loaded and loops calmly; pausing is up to the child or parent. Browsers may
 * refuse to start a clip with sound on their own, so then it starts muted with
 * a big "Tap for sound" button. The clip's own voice reads the sentence.
 */
export default function LessonVideo({
  source,
  onTime,
}: {
  source: number;
  /** where the clip is, in seconds, a few times a second (to follow the sentence being read) */
  onTime?: (seconds: number, duration: number) => void;
}) {
  const player = useVideoPlayer(source, (p) => {
    p.loop = true;
    p.timeUpdateEventInterval = 0.25;
  });
  const ar = useSettings().settings.language === "ar-SA";
  const [needsTap, setNeedsTap] = useState(false);
  const started = useRef(false);

  function start() {
    if (started.current) return;
    started.current = true;
    player.muted = false;
    player.play();
    // a browser that blocks sound leaves the clip paused: play it muted instead
    setTimeout(() => {
      if (!player.playing) {
        player.muted = true;
        player.play();
        setNeedsTap(true);
      }
    }, 600);
  }

  useEventListener(player, "statusChange", ({ status }) => {
    if (status === "readyToPlay") start();
  });
  useEventListener(player, "timeUpdate", ({ currentTime }) => {
    if (onTime) onTime(currentTime, player.duration);
  });
  // already loaded (a clip shown before): start straight away
  useEffect(() => {
    if (player.status === "readyToPlay") start();
  }, [player]);

  function soundOn() {
    player.muted = false;
    player.play();
    setNeedsTap(false);
  }

  return (
    <View style={styles.box}>
      <VideoView player={player} style={styles.video} contentFit="contain" nativeControls />
      {needsTap && (
        <Pressable onPress={soundOn} style={styles.soundBtn} accessibilityRole="button" accessibilityLabel={ar ? "اضغط لتشغيل الصوت" : "Tap for sound"}>
          <Ionicons name="volume-high" size={22} color="white" />
          <Text style={styles.soundText}>{ar ? "اضغط لتشغيل الصوت" : "Tap for sound"}</Text>
        </Pressable>
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  box: {
    width: "100%",
    aspectRatio: 16 / 9,
    backgroundColor: colors.card,
    borderRadius: 14,
    overflow: "hidden",
  },
  video: { width: "100%", height: "100%" },
  soundBtn: {
    position: "absolute",
    top: 12,
    alignSelf: "center",
    flexDirection: "row",
    alignItems: "center",
    gap: 8,
    paddingHorizontal: 16,
    paddingVertical: 10,
    borderRadius: 24,
    backgroundColor: colors.forest,
  },
  soundText: { color: "white", fontSize: 15, fontWeight: "800" },
});
