import React from "react";
import { Platform, Pressable, RefreshControl, ScrollView, StyleSheet, View, useWindowDimensions } from "react-native";
import { ActivityIndicator, Button, Icon, SegmentedButtons, Text } from "react-native-paper";
import { colors, shadow } from "../lib/theme";

export const MAX_WIDTH = 1120;

export function useLayout() {
  const { width } = useWindowDimensions();
  return { width, isWide: width >= 900, isMedium: width >= 640 };
}

/** Scrollable page with centred, width-limited content and pull-to-refresh. */
export function Page({ children, header, onRefresh, refreshing = false, contentStyle, footer }) {
  return (
    <View style={styles.page}>
      {header}
      <ScrollView
        contentContainerStyle={styles.scroll}
        refreshControl={
          onRefresh ? (
            <RefreshControl refreshing={refreshing} onRefresh={onRefresh} colors={[colors.primary]} tintColor={colors.primary} />
          ) : undefined
        }
      >
        <View style={[styles.container, contentStyle]}>{children}</View>
      </ScrollView>
      {footer}
    </View>
  );
}

const TAB_THEME = { colors: { secondaryContainer: colors.primarySoft, onSecondaryContainer: colors.primaryDark } };

/** Segmented tabs tinted with the brand green. */
export function Tabs({ value, onChange, buttons }) {
  const { isMedium } = useLayout();
  const items = isMedium ? buttons : buttons.map(({ icon, ...b }) => ({ ...b, labelStyle: { fontSize: 13 } }));
  return (
    <View style={{ marginTop: 18 }}>
      <SegmentedButtons value={value} onValueChange={onChange} buttons={items} theme={TAB_THEME} />
    </View>
  );
}

export function Card({ children, style, accent }) {
  return (
    <View style={[styles.card, accent && { borderLeftWidth: 4, borderLeftColor: accent }, style]}>{children}</View>
  );
}

/** Responsive grid: one column on phones, two on wide screens. */
export function Grid({ children, columns }) {
  const { isWide } = useLayout();
  const cols = columns || (isWide ? 2 : 1);
  const items = React.Children.toArray(children).filter(Boolean);
  return (
    <View style={styles.grid}>
      {items.map((child, i) => (
        <View key={child.key ?? i} style={{ width: cols === 1 ? "100%" : `${100 / cols}%`, padding: 6 }}>
          {child}
        </View>
      ))}
    </View>
  );
}

export function Pill({ label, icon, color = colors.primaryDark, bg = colors.primarySoft, style }) {
  return (
    <View style={[styles.pill, { backgroundColor: bg }, style]}>
      {icon ? <Icon source={icon} size={14} color={color} /> : null}
      <Text style={[styles.pillText, { color }]} numberOfLines={1}>
        {label}
      </Text>
    </View>
  );
}

export function StatCard({ icon, label, value, hint, tone = "green", onPress, active }) {
  const { isMedium } = useLayout();
  const palette = {
    green: [colors.primarySoft, colors.primaryDark],
    gold: [colors.accentSoft, colors.accentText],
    blue: [colors.infoSoft, colors.info],
    red: [colors.dangerSoft, colors.danger],
  }[tone];
  const Wrapper = onPress ? Pressable : View;
  return (
    <Wrapper
      onPress={onPress}
      style={({ hovered } = {}) => [
        styles.stat,
        !isMedium && styles.statCompact,
        active && { borderColor: palette[1] },
        hovered && Platform.OS === "web" && { transform: [{ translateY: -1 }] },
      ]}
      accessibilityRole={onPress ? "button" : undefined}
    >
      <View style={[styles.statIcon, { backgroundColor: palette[0] }, !isMedium && { width: 32, height: 32, borderRadius: 10 }]}>
        <Icon source={icon} size={isMedium ? 20 : 18} color={palette[1]} />
      </View>
      <View style={{ flex: isMedium ? 1 : undefined, minWidth: 0 }}>
        <Text variant="labelMedium" style={{ color: colors.muted }} numberOfLines={1}>
          {label}
        </Text>
        <Text variant={isMedium ? "titleLarge" : "titleMedium"} style={styles.statValue} numberOfLines={1}>
          {value}
        </Text>
        {hint ? (
          <Text variant="bodySmall" style={{ color: colors.subtle }} numberOfLines={1}>
            {hint}
          </Text>
        ) : null}
      </View>
    </Wrapper>
  );
}

export function StatRow({ children }) {
  const { isWide, isMedium } = useLayout();
  const cols = isWide ? 4 : isMedium ? 2 : 2;
  return (
    <View style={[styles.grid, { marginHorizontal: -5 }]}>
      {React.Children.toArray(children).map((child, i) => (
        <View key={i} style={{ width: `${100 / cols}%`, padding: 5 }}>
          {child}
        </View>
      ))}
    </View>
  );
}

export function SectionTitle({ title, subtitle, right }) {
  return (
    <View style={styles.sectionTitle}>
      <View style={{ flex: 1 }}>
        <Text variant="titleLarge" style={{ fontWeight: "700", color: colors.text }}>
          {title}
        </Text>
        {subtitle ? (
          <Text variant="bodyMedium" style={{ color: colors.muted, marginTop: 2 }}>
            {subtitle}
          </Text>
        ) : null}
      </View>
      {right}
    </View>
  );
}

export function EmptyState({ icon = "sprout-outline", title, message, action, onAction }) {
  return (
    <View style={styles.empty}>
      <View style={styles.emptyIcon}>
        <Icon source={icon} size={34} color={colors.primary} />
      </View>
      <Text variant="titleMedium" style={{ fontWeight: "700", textAlign: "center" }}>
        {title}
      </Text>
      {message ? (
        <Text variant="bodyMedium" style={{ color: colors.muted, textAlign: "center", maxWidth: 380 }}>
          {message}
        </Text>
      ) : null}
      {action ? (
        <Button mode="contained" onPress={onAction} style={{ marginTop: 8 }} icon="plus">
          {action}
        </Button>
      ) : null}
    </View>
  );
}

export function Loader({ label = "Loading…" }) {
  return (
    <View style={styles.empty}>
      <ActivityIndicator color={colors.primary} />
      <Text variant="bodyMedium" style={{ color: colors.muted }}>
        {label}
      </Text>
    </View>
  );
}

export function ErrorBanner({ message, onRetry }) {
  if (!message) return null;
  return (
    <View style={styles.errorBanner}>
      <Icon source="alert-circle-outline" size={20} color={colors.danger} />
      <Text variant="bodyMedium" style={{ color: colors.danger, flex: 1 }}>
        {message}
      </Text>
      {onRetry ? (
        <Button compact textColor={colors.danger} onPress={onRetry}>
          Retry
        </Button>
      ) : null}
    </View>
  );
}

export function KeyValue({ label, value, strong, valueColor }) {
  return (
    <View style={{ minWidth: 0 }}>
      <Text variant="labelSmall" style={{ color: colors.subtle, textTransform: "uppercase", letterSpacing: 0.4 }}>
        {label}
      </Text>
      <Text
        variant={strong ? "titleMedium" : "bodyLarge"}
        style={{ color: valueColor || colors.text, fontWeight: strong ? "700" : "500" }}
        numberOfLines={1}
      >
        {value}
      </Text>
    </View>
  );
}

const styles = StyleSheet.create({
  page: { flex: 1, backgroundColor: colors.bg },
  scroll: { flexGrow: 1, paddingBottom: 120 },
  container: { width: "100%", maxWidth: MAX_WIDTH, alignSelf: "center", paddingHorizontal: 16, paddingTop: 20 },
  card: {
    backgroundColor: colors.surface,
    borderRadius: 16,
    padding: 16,
    borderWidth: 1,
    borderColor: colors.border,
    ...shadow,
  },
  grid: { flexDirection: "row", flexWrap: "wrap", marginHorizontal: -6 },
  pill: {
    flexDirection: "row",
    alignItems: "center",
    gap: 4,
    paddingHorizontal: 10,
    paddingVertical: 4,
    borderRadius: 999,
    alignSelf: "flex-start",
  },
  pillText: { fontSize: 12, fontWeight: "600" },
  stat: {
    flexDirection: "row",
    alignItems: "center",
    gap: 12,
    backgroundColor: colors.surface,
    borderRadius: 16,
    padding: 14,
    borderWidth: 1,
    borderColor: colors.border,
    ...shadow,
  },
  statCompact: { flexDirection: "column", alignItems: "flex-start", gap: 8, padding: 12 },
  statIcon: { width: 40, height: 40, borderRadius: 12, alignItems: "center", justifyContent: "center" },
  statValue: { fontWeight: "800", color: colors.text },
  sectionTitle: { flexDirection: "row", alignItems: "flex-end", gap: 12, marginTop: 24, marginBottom: 12 },
  empty: {
    alignItems: "center",
    justifyContent: "center",
    gap: 8,
    paddingVertical: 40,
    paddingHorizontal: 16,
    backgroundColor: colors.surface,
    borderRadius: 16,
    borderWidth: 1,
    borderStyle: "dashed",
    borderColor: "#CFD8CA",
  },
  emptyIcon: {
    width: 64,
    height: 64,
    borderRadius: 32,
    backgroundColor: colors.primarySoft,
    alignItems: "center",
    justifyContent: "center",
    marginBottom: 4,
  },
  errorBanner: {
    flexDirection: "row",
    alignItems: "center",
    gap: 8,
    padding: 12,
    borderRadius: 12,
    backgroundColor: colors.dangerSoft,
    marginBottom: 12,
  },
});
