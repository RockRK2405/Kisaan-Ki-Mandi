import React from "react";
import { KeyboardAvoidingView, Platform, ScrollView, StyleSheet, View, useWindowDimensions } from "react-native";
import { Text } from "react-native-paper";
import { LinearGradient } from "expo-linear-gradient";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { colors } from "../lib/theme";
import FarmScene from "./FarmScene";
import Logo from "./Logo";
import { useLayout } from "./ui";

/** Split layout on desktop (illustration | form); stacked on phones. */
export default function AuthLayout({ title, subtitle, children }) {
  const { isWide, width } = useLayout();
  const { height } = useWindowDimensions();
  const insets = useSafeAreaInsets();

  if (isWide) {
    return (
      <View style={styles.row}>
        <LinearGradient colors={[colors.hero, colors.heroDeep]} style={styles.side}>
          <Logo height={64} />
          <View style={{ gap: 8, maxWidth: 440 }}>
            <Text variant="headlineMedium" style={styles.sideTitle}>
              Sell your harvest directly — fair prices, no middlemen.
            </Text>
            <Text variant="bodyLarge" style={{ color: colors.primaryDark }}>
              Kisaan ki Mandi connects farmers with government and private dealers at or above MSP.
            </Text>
          </View>
          <FarmScene width={Math.min(400, width * 0.3, (height - 300) / 1.4)} style={{ alignSelf: "center", marginBottom: -48 }} />
        </LinearGradient>
        <ScrollView style={{ flex: 1, backgroundColor: colors.bg }} contentContainerStyle={styles.formWrap}>
          <View style={styles.form}>
            <Header title={title} subtitle={subtitle} />
            {children}
          </View>
        </ScrollView>
      </View>
    );
  }

  return (
    <KeyboardAvoidingView style={{ flex: 1, backgroundColor: colors.bg }} behavior={Platform.OS === "ios" ? "padding" : undefined}>
      <ScrollView contentContainerStyle={{ flexGrow: 1, paddingBottom: 32 }} keyboardShouldPersistTaps="handled">
        <LinearGradient colors={[colors.hero, colors.heroDeep]} style={[styles.top, { paddingTop: insets.top + 16 }]}>
          <Logo height={52} />
        </LinearGradient>
        <View style={styles.mobileForm}>
          <Header title={title} subtitle={subtitle} />
          {children}
        </View>
      </ScrollView>
    </KeyboardAvoidingView>
  );
}

function Header({ title, subtitle }) {
  return (
    <View style={{ gap: 4, marginBottom: 8 }}>
      <Text variant="headlineSmall" style={{ fontWeight: "800", color: colors.text }}>
        {title}
      </Text>
      {subtitle ? (
        <Text variant="bodyMedium" style={{ color: colors.muted }}>
          {subtitle}
        </Text>
      ) : null}
    </View>
  );
}

const styles = StyleSheet.create({
  row: { flex: 1, flexDirection: "row" },
  side: { flex: 1, padding: 48, justifyContent: "space-between", overflow: "hidden", maxWidth: 640 },
  sideTitle: { fontWeight: "800", color: colors.primaryDark, lineHeight: 40 },
  formWrap: { flexGrow: 1, justifyContent: "center", padding: 32 },
  form: {
    width: "100%",
    maxWidth: 460,
    alignSelf: "center",
    gap: 12,
    backgroundColor: colors.surface,
    padding: 32,
    borderRadius: 24,
    borderWidth: 1,
    borderColor: colors.border,
  },
  top: { alignItems: "center", paddingBottom: 40, borderBottomLeftRadius: 28, borderBottomRightRadius: 28 },
  mobileForm: {
    marginTop: -24,
    marginHorizontal: 16,
    padding: 20,
    gap: 12,
    backgroundColor: colors.surface,
    borderRadius: 20,
    borderWidth: 1,
    borderColor: colors.border,
    maxWidth: 520,
    width: "auto",
    alignSelf: "stretch",
  },
});
