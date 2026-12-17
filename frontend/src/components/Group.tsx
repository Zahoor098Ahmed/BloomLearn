import { Children, isValidElement, type ReactNode } from "react";
import { View, Text, Pressable, StyleSheet } from "react-native";
import { Ionicons } from "@expo/vector-icons";
import { colors, type, textGlow } from "../theme";
import { useResponsive } from "../modules/responsive";

/**
 * A white card: the heading is its top line, then the rows. On a tablet the
 * rows are split by thin lines; on a phone each row is its own light pill.
 */
export default function Group({
  title,
  note,
  icon,
  children,
}: {
  title?: string;
  note?: string;
  /** an icon before the heading */
  icon?: keyof typeof Ionicons.glyphMap;
  children: ReactNode;
}) {
  const { isTablet } = useResponsive();
  const rows = Children.toArray(children).filter(Boolean);
  return (
    <View style={styles.wrap}>
      <View style={styles.card}>
        {!!title && (
          <View style={styles.titleRow}>
            {icon && <Ionicons name={icon} size={isTablet ? 20 : 24} color={B.blue} />}
            <Text style={[type.eyebrow, styles.title, !isTablet && styles.titlePhone]}>{title}</Text>
          </View>
        )}
        {rows.map((row, i) => {
          const isRow = isValidElement(row) && row.type === Row;
          if (!isTablet && isRow) {
            const soft = !!(row.props as { soft?: boolean }).soft;
            return (
              <View key={i} style={[styles.pill, soft && styles.pillSoft]}>
                {row}
              </View>
            );
          }
          return (
            <View key={i} style={isTablet && isRow && i > 0 ? styles.divider : undefined}>
              {row}
            </View>
          );
        })}
      </View>
      {!!note && <Text style={styles.note}>{note}</Text>}
    </View>
  );
}

/** One row: tinted icon, label (+ optional detail), and a trailing control. */
export function Row({
  icon,
  tint = "#1565d8",
  bg = "#e2eefd",
  label,
  detail,
  leading,
  trailing,
  chevron,
  danger,
  soft,
  onPress,
}: {
  icon: keyof typeof Ionicons.glyphMap;
  tint?: string;
  bg?: string;
  label: string;
  detail?: string;
  leading?: ReactNode;
  trailing?: ReactNode;
  chevron?: boolean;
  danger?: boolean;
  /** a light blue bar (like "Test voice") */
  soft?: boolean;
  onPress?: () => void;
}) {
  const { isTablet } = useResponsive();
  const phone = !isTablet;
  const body = (
    <>
      {leading ?? (
        <View style={[styles.icon, phone && styles.iconPhone, { backgroundColor: danger ? colors.pink : bg }]}>
          <Ionicons name={icon} size={phone ? 24 : 19} color={danger ? colors.danger : tint} />
        </View>
      )}
      <View style={{ flex: 1 }}>
        <Text style={[styles.label, phone && styles.labelPhone, danger && { color: colors.danger }]}>{label}</Text>
        {!!detail && <Text style={styles.detail}>{detail}</Text>}
      </View>
      {trailing}
      {chevron && <Ionicons name="chevron-forward" size={18} color={B.blue} />}
    </>
  );
  if (!onPress) return <View style={[styles.row, soft && styles.soft]}>{body}</View>;
  return (
    <Pressable onPress={onPress} style={({ pressed }) => [styles.row, soft && styles.soft, pressed && { backgroundColor: colors.cardMuted }]}>
      {body}
    </Pressable>
  );
}

// the bright blue look of the app
const B = { card: "#ffffff", line: "#e3eaf5", divider: "#e8eff9", ink: "#0f1f3d", mid: "#5b6b86", navy: "#0b3a82", blue: "#1565d8" };

const styles = StyleSheet.create({
  wrap: { marginTop: 18 },
  card: {
    backgroundColor: B.card,
    borderRadius: 26,
    borderWidth: 1,
    borderColor: B.line,
    overflow: "hidden",
    paddingBottom: 6,
    shadowColor: "#0b3a82",
    shadowOpacity: 0.07,
    shadowRadius: 16,
    shadowOffset: { width: 0, height: 6 },
    elevation: 2,
  },
  titleRow: { flexDirection: "row", alignItems: "center", gap: 9, paddingTop: 16, paddingBottom: 8, paddingHorizontal: 16 },
  title: { color: B.navy, fontSize: 14.5, fontWeight: "900", letterSpacing: 0.5 },
  titlePhone: { fontSize: 17, letterSpacing: 0.3 },
  divider: { borderTopWidth: 1, borderTopColor: B.divider },
  pill: {
    backgroundColor: "#f9fbff",
    borderRadius: 26,
    borderWidth: 1.5,
    borderColor: "#e1ebf8",
    marginHorizontal: 12,
    marginBottom: 10,
    overflow: "hidden",
  },
  pillSoft: { backgroundColor: "#e6f0fd", borderColor: "#c6daf6", borderRadius: 32, marginTop: 4 },
  note: { fontSize: 12.5, color: "#33476b", lineHeight: 18, marginTop: 8, marginHorizontal: 6, ...textGlow },
  row: { flexDirection: "row", alignItems: "center", gap: 12, paddingVertical: 14, paddingHorizontal: 16 },
  soft: { backgroundColor: "#e9f1fd" },
  icon: { width: 44, height: 44, borderRadius: 22, alignItems: "center", justifyContent: "center" },
  label: { fontSize: 16, fontWeight: "800", color: B.navy },
  labelPhone: { fontSize: 17, fontWeight: "700" },
  iconPhone: { width: 52, height: 52, borderRadius: 26 },
  detail: { fontSize: 12.5, color: B.mid, marginTop: 2, lineHeight: 17 },
});
