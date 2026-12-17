import { View, Text, Pressable, StyleSheet } from "react-native";
import { Ionicons } from "@expo/vector-icons";
import { useSettings } from "../context/SettingsContext";
import { isRTL } from "../modules/i18n";
import { getActiveProfile } from "../modules/childProfiles";
import Logo from "./Logo";
import LanguageToggle from "./LanguageToggle";
import RingAvatar from "./RingAvatar";
import { childName } from "../modules/planText";

const B = { card: "#ffffff", ink: "#0f1f3d", mid: "#5b6b86", navy: "#0b3a82", blue: "#1565d8", green: "#16a34a" };

/**
 * A tablet screen's top bar: the BloomLearn brand, back, the screen's title in
 * the middle, then the child, language and an icon for this screen.
 */
export default function BrandHeader({
  title,
  onBack,
  icon = "settings",
}: {
  title: string;
  onBack?: () => void;
  icon?: keyof typeof Ionicons.glyphMap;
}) {
  const { settings } = useSettings();
  const child = getActiveProfile();
  return (
    <View style={styles.bar}>
      <View style={styles.brand}>
        <Logo size={40} />
        <View>
          <Text style={styles.brandName}>
            Bloom<Text style={{ color: B.green }}>Learn</Text>
          </Text>
          <Text style={styles.brandBy}>by Hope Bridge Digital</Text>
        </View>
      </View>
      {onBack && (
        <Pressable onPress={onBack} style={styles.round} hitSlop={8} accessibilityRole="button" accessibilityLabel="Back">
          <Ionicons name={isRTL(settings.language) ? "chevron-forward" : "chevron-back"} size={24} color={B.blue} />
        </Pressable>
      )}
      <View style={styles.titleWrap}>
        <View style={styles.titlePill}>
          <Ionicons name={icon} size={30} color="white" />
          <Text style={styles.title} numberOfLines={1}>
            {title}
          </Text>
        </View>
      </View>
      {child && (
        <View style={styles.childPill}>
          <RingAvatar uri={child.photoUrl || child.faceEnrollment?.photoUri} emoji={child.avatarIcon} size={30} />
          <Text style={styles.childName} numberOfLines={1}>
            {childName(child.name, settings.language, child.nameAr).split(" ")[0]}
          </Text>
        </View>
      )}
      <LanguageToggle />
      <View style={styles.round}>
        <Ionicons name={icon} size={22} color={B.blue} />
      </View>
    </View>
  );
}

const shadow = {
  shadowColor: "#0b3a82",
  shadowOpacity: 0.08,
  shadowRadius: 14,
  shadowOffset: { width: 0, height: 5 },
  elevation: 3,
};

const styles = StyleSheet.create({
  bar: { flexDirection: "row", alignItems: "center", gap: 14, paddingVertical: 12 },
  brand: { flexDirection: "row", alignItems: "center", gap: 10, backgroundColor: B.card, paddingVertical: 8, paddingLeft: 10, paddingRight: 18, borderRadius: 30, ...shadow },
  brandName: { fontSize: 19, fontWeight: "900", color: B.navy, letterSpacing: -0.4 },
  brandBy: { fontSize: 10.5, fontWeight: "700", color: B.mid },
  round: { width: 46, height: 46, borderRadius: 23, backgroundColor: B.card, alignItems: "center", justifyContent: "center", ...shadow },
  titleWrap: { flex: 1, alignItems: "center" },
  titlePill: { flexDirection: "row", alignItems: "center", gap: 12, backgroundColor: B.blue, paddingVertical: 10, paddingHorizontal: 30, borderRadius: 34, shadowColor: B.blue, shadowOpacity: 0.3, shadowRadius: 14, shadowOffset: { width: 0, height: 6 }, elevation: 4 },
  title: { fontSize: 30, fontWeight: "900", color: "white", letterSpacing: -0.4 },
  childPill: { flexDirection: "row", alignItems: "center", gap: 8, backgroundColor: B.card, paddingVertical: 5, paddingLeft: 5, paddingRight: 14, borderRadius: 26, maxWidth: 170, ...shadow },
  childName: { fontSize: 14.5, fontWeight: "800", color: B.ink, flexShrink: 1 },
});
