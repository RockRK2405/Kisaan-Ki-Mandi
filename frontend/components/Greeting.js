import React from "react";
import { StyleSheet, View } from "react-native";
import { Text } from "react-native-paper";
import { Image } from "expo-image";
import { LinearGradient } from "expo-linear-gradient";
import { firstName } from "../lib/format";
import { colors } from "../lib/theme";
import { Pill, useLayout } from "./ui";

export default function Greeting({ name, line, tag, art, artStyle, children }) {
  const { isMedium } = useLayout();
  return (
    <LinearGradient colors={[colors.hero, colors.heroDeep]} start={{ x: 0, y: 0 }} end={{ x: 1, y: 1 }} style={styles.box}>
      <View style={{ flex: 1, gap: 6, minWidth: 0 }}>
        {tag ? <Pill {...tag} bg="rgba(255,255,255,0.75)" /> : null}
        <Text variant={isMedium ? "headlineMedium" : "headlineSmall"} style={styles.title} numberOfLines={2}>
          Namaste, {firstName(name)}
        </Text>
        <Text variant="bodyMedium" style={{ color: "#2C4A2F" }}>
          {line}
        </Text>
        {children}
      </View>
      {isMedium && art ? <Image source={art} style={artStyle} contentFit="contain" /> : null}
    </LinearGradient>
  );
}

const styles = StyleSheet.create({
  box: {
    flexDirection: "row",
    alignItems: "flex-end",
    gap: 16,
    padding: 20,
    borderRadius: 20,
    overflow: "hidden",
    marginBottom: 14,
  },
  title: { fontWeight: "800", color: colors.primaryDark },
});
