import React from "react";
import { ScrollView, StyleSheet, View, useWindowDimensions } from "react-native";
import { Button, Icon, Text } from "react-native-paper";
import { LinearGradient } from "expo-linear-gradient";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import FarmScene from "../components/FarmScene";
import Logo from "../components/Logo";
import { useLayout } from "../components/ui";
import { colors } from "../lib/theme";

const FEATURES = [
  { icon: "shield-check-outline", title: "MSP protected", text: "Every offer is at or above the government's Minimum Support Price." },
  { icon: "handshake-outline", title: "Direct to dealers", text: "Sell to FCI / state agencies or private traders in your mandi." },
  { icon: "truck-check-outline", title: "Track every deal", text: "Follow each sale from acceptance to delivery and payment." },
];

export default function Welcome({ navigation }) {
  const { isWide, width } = useLayout();
  const { height } = useWindowDimensions();
  const insets = useSafeAreaInsets();
  const sceneWidth = isWide ? Math.min(440, width * 0.34, (height - 40) / 1.4) : Math.min(380, width - 32);

  return (
    <LinearGradient colors={[colors.hero, colors.heroDeep]} style={{ flex: 1 }}>
      <ScrollView contentContainerStyle={{ flexGrow: 1, paddingTop: insets.top }}>
        <View style={[styles.wrap, isWide && styles.wrapWide]}>
          <View style={[styles.copy, isWide && { flex: 1, justifyContent: "center", paddingVertical: 40 }]}>
            <Logo height={isWide ? 80 : 64} style={!isWide && { alignSelf: "center" }} />
            <Text variant={isWide ? "displaySmall" : "headlineMedium"} style={[styles.title, !isWide && { textAlign: "center" }]}>
              Sell your harvest directly.{"\n"}Fair prices, no middlemen.
            </Text>
            <Text variant="titleMedium" style={[styles.lead, !isWide && { textAlign: "center" }]}>
              A government-regulated mandi that connects farmers with government and private dealers.
            </Text>
            <View style={[styles.ctas, !isWide && { flexDirection: "column", alignSelf: "stretch" }]}>
              <Button
                mode="contained"
                icon="account-plus-outline"
                contentStyle={styles.ctaContent}
                labelStyle={styles.ctaLabel}
                onPress={() => navigation.navigate("register")}
              >
                Create account
              </Button>
              <Button
                mode="outlined"
                icon="login"
                contentStyle={styles.ctaContent}
                labelStyle={styles.ctaLabel}
                onPress={() => navigation.navigate("login")}
                style={styles.outlined}
                textColor={colors.primaryDark}
              >
                Log in
              </Button>
            </View>
            <View style={styles.features}>
              {FEATURES.map((f) => (
                <View key={f.title} style={styles.feature}>
                  <View style={styles.featureIcon}>
                    <Icon source={f.icon} size={22} color={colors.primaryDark} />
                  </View>
                  <View style={{ flex: 1 }}>
                    <Text variant="titleSmall" style={{ fontWeight: "700", color: colors.text }}>
                      {f.title}
                    </Text>
                    <Text variant="bodySmall" style={{ color: colors.muted }}>
                      {f.text}
                    </Text>
                  </View>
                </View>
              ))}
            </View>
          </View>
          <FarmScene width={sceneWidth} style={{ alignSelf: isWide ? "flex-end" : "center", marginTop: isWide ? 0 : 8 }} />
        </View>
      </ScrollView>
    </LinearGradient>
  );
}

const styles = StyleSheet.create({
  wrap: { flex: 1, width: "100%", maxWidth: 1180, alignSelf: "center", paddingHorizontal: 16, paddingTop: 28, gap: 12 },
  wrapWide: { flexDirection: "row", alignItems: "stretch", paddingHorizontal: 48, paddingTop: 0, gap: 48 },
  copy: { gap: 18, paddingBottom: 24 },
  title: { fontWeight: "800", color: colors.primaryDark },
  lead: { color: "#2C4A2F", fontWeight: "400", maxWidth: 560 },
  ctas: { flexDirection: "row", gap: 12, flexWrap: "wrap" },
  ctaContent: { height: 52, paddingHorizontal: 8 },
  ctaLabel: { fontSize: 16, fontWeight: "700" },
  outlined: { borderColor: colors.primaryDark, borderWidth: 1.5, backgroundColor: "rgba(255,255,255,0.55)" },
  features: { gap: 10, marginTop: 8, maxWidth: 560 },
  feature: {
    flexDirection: "row",
    gap: 10,
    padding: 14,
    borderRadius: 16,
    backgroundColor: "rgba(255,255,255,0.72)",
    alignItems: "center",
  },
  featureIcon: { width: 40, height: 40, borderRadius: 12, backgroundColor: colors.primarySoft, alignItems: "center", justifyContent: "center" },
});
