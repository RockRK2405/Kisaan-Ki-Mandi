import React from "react";
import { View } from "react-native";
import { ActivityIndicator } from "react-native-paper";
import { LinearGradient } from "expo-linear-gradient";
import Logo from "../components/Logo";
import { colors } from "../lib/theme";

export default function Splash() {
  return (
    <LinearGradient colors={[colors.hero, colors.heroDeep]} style={{ flex: 1, alignItems: "center", justifyContent: "center" }}>
      <View style={{ alignItems: "center", gap: 24 }}>
        <Logo height={110} />
        <ActivityIndicator color={colors.primaryDark} />
      </View>
    </LinearGradient>
  );
}
