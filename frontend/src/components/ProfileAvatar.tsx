import { Image, StyleSheet, View } from "react-native";
import { Ionicons } from "@expo/vector-icons";
import { colors } from "../theme";

interface Props {
  uri?: string | null;
  size: number;
  backgroundColor?: string;
  iconColor?: string;
  borderColor?: string;
  borderWidth?: number;
}

export default function ProfileAvatar({
  uri,
  size,
  backgroundColor = "#e2eefd",
  iconColor = "#1565d8",
  borderColor = colors.border,
  borderWidth = 1,
}: Props) {
  return (
    <View
      style={[
        styles.frame,
        { width: size, height: size, borderRadius: size / 2, backgroundColor, borderColor, borderWidth },
      ]}
    >
      {/* Child photo hidden for now — show icon only; uncomment below to restore real photo
      {uri ? (
        <Image source={{ uri }} resizeMode="cover" style={{ width: "100%", height: "100%" }} />
      ) : (
        <Ionicons name="person" size={size * 0.52} color={iconColor} />
      )}
      */}
      <Ionicons name="person" size={size * 0.52} color={iconColor} />
    </View>
  );
}

const styles = StyleSheet.create({
  frame: { alignItems: "center", justifyContent: "center", overflow: "hidden" },
});
