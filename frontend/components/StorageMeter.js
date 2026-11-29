import React from "react";
import { StyleSheet, View } from "react-native";
import { Button, Icon, Text } from "react-native-paper";
import { formatQtl } from "../lib/format";
import { colors } from "../lib/theme";
import { Card } from "./ui";

/** Warehouse usage: stored (delivered/paid) + committed (accepted, not delivered). */
export default function StorageMeter({ capacity = 0, stored = 0, committed = 0, onEdit }) {
  const free = Math.max(0, capacity - stored - committed);
  const pct = (v) => (capacity > 0 ? Math.min(100, (v / capacity) * 100) : 0);
  const over = capacity > 0 && stored + committed > capacity;
  return (
    <Card>
      <View style={styles.head}>
        <View style={styles.icon}>
          <Icon source="warehouse" size={22} color={colors.primaryDark} />
        </View>
        <View style={{ flex: 1 }}>
          <Text variant="titleMedium" style={{ fontWeight: "700" }}>
            Storage
          </Text>
          <Text variant="bodySmall" style={{ color: colors.muted }}>
            {capacity > 0 ? `${formatQtl(free)} free of ${formatQtl(capacity)}` : "Set your warehouse capacity to track space"}
          </Text>
        </View>
        {onEdit ? (
          <Button compact icon="pencil-outline" onPress={onEdit}>
            {capacity > 0 ? "Edit" : "Set capacity"}
          </Button>
        ) : null}
      </View>
      <View style={styles.bar}>
        <View style={{ width: `${pct(stored)}%`, backgroundColor: colors.primary }} />
        <View style={{ width: `${pct(committed)}%`, backgroundColor: colors.accent }} />
      </View>
      <View style={styles.legend}>
        <Legend color={colors.primary} label="Stored" value={formatQtl(stored)} />
        <Legend color={colors.accent} label="Incoming (in deal)" value={formatQtl(committed)} />
        <Legend color="#DDE3D8" label="Free" value={capacity > 0 ? formatQtl(free) : "—"} />
      </View>
      {over ? (
        <Text variant="bodySmall" style={{ color: colors.danger, marginTop: 8 }}>
          Incoming stock exceeds your capacity — free up space or update capacity.
        </Text>
      ) : null}
    </Card>
  );
}

function Legend({ color, label, value }) {
  return (
    <View style={{ flexDirection: "row", alignItems: "center", gap: 6 }}>
      <View style={{ width: 10, height: 10, borderRadius: 5, backgroundColor: color }} />
      <Text variant="bodySmall" style={{ color: colors.muted }}>
        {label}
      </Text>
      <Text variant="labelMedium" style={{ fontWeight: "700" }}>
        {value}
      </Text>
    </View>
  );
}

const styles = StyleSheet.create({
  head: { flexDirection: "row", alignItems: "center", gap: 12 },
  icon: { width: 40, height: 40, borderRadius: 12, backgroundColor: colors.primarySoft, alignItems: "center", justifyContent: "center" },
  bar: {
    flexDirection: "row",
    height: 12,
    borderRadius: 6,
    overflow: "hidden",
    backgroundColor: "#E8EDE4",
    marginTop: 14,
  },
  legend: { flexDirection: "row", flexWrap: "wrap", gap: 16, marginTop: 10 },
});
