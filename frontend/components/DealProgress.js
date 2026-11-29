import React from "react";
import { StyleSheet, View } from "react-native";
import { Icon, Text } from "react-native-paper";
import { colors } from "../lib/theme";

const STEPS = [
  { key: "deal_done", label: "Accepted", icon: "handshake-outline" },
  { key: "delivered", label: "Delivered", icon: "truck-check-outline" },
  { key: "payment_done", label: "Paid", icon: "cash-check" },
];
const ORDER = { deal_done: 0, late: 0, delivered: 1, payment_done: 2 };

export default function DealProgress({ status }) {
  const current = ORDER[status] ?? -1;
  return (
    <View style={styles.row}>
      {STEPS.map((step, i) => {
        const done = i <= current;
        return (
          <React.Fragment key={step.key}>
            {i > 0 ? <View style={[styles.line, i <= current && styles.lineDone]} /> : null}
            <View style={styles.step}>
              <View style={[styles.dot, done && styles.dotDone]}>
                <Icon source={done ? (i === current ? step.icon : "check") : step.icon} size={16} color={done ? "#fff" : colors.subtle} />
              </View>
              <Text variant="labelSmall" style={{ color: done ? colors.primaryDark : colors.subtle, fontWeight: done ? "700" : "500" }}>
                {step.label}
              </Text>
            </View>
          </React.Fragment>
        );
      })}
    </View>
  );
}

const styles = StyleSheet.create({
  row: { flexDirection: "row", alignItems: "flex-start", paddingVertical: 4 },
  step: { alignItems: "center", gap: 4, width: 64 },
  dot: {
    width: 30,
    height: 30,
    borderRadius: 15,
    backgroundColor: "#EEF1EA",
    alignItems: "center",
    justifyContent: "center",
    borderWidth: 1,
    borderColor: colors.border,
  },
  dotDone: { backgroundColor: colors.primary, borderColor: colors.primary },
  line: { flex: 1, height: 3, backgroundColor: colors.border, marginTop: 14, borderRadius: 2, marginHorizontal: -10 },
  lineDone: { backgroundColor: colors.primary },
});
