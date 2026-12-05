import React from "react";
import { View } from "react-native";
import { Text } from "react-native-paper";
import { Image } from "expo-image";
import { colors } from "../lib/theme";
import images from "./images";

const EMBLEM_RATIO = 459 / 445; // width / height of assets/emblem.png

/** Brand mark: emblem + "Kisaan ki Mandi" wordmark, scaled from `height`. */
export default function Logo({ height = 44, style }) {
  const title = Math.round(height * 0.2);
  const tagline = Math.max(9, Math.round(height * 0.1));
  return (
    <View
      style={[{ flexDirection: "row", alignItems: "center", gap: height * 0.12 }, style]}
      accessibilityRole="image"
      accessibilityLabel="Kisaan ki Mandi"
    >
      <Image source={images.emblem} contentFit="contain" style={{ height, width: height * EMBLEM_RATIO }} />
      <View>
        <Text
          numberOfLines={1}
          style={{ fontSize: title, lineHeight: title * 1.15, fontWeight: "800", color: colors.text, letterSpacing: 0.4 }}
        >
          KISAAN KI MANDI
        </Text>
        <Text numberOfLines={2} style={{ fontSize: tagline, lineHeight: tagline * 1.3, color: colors.muted, marginTop: 2 }}>
          Online marketplace for{"\n"}farmers and dealers
        </Text>
      </View>
    </View>
  );
}
