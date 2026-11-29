import React from "react";
import { View } from "react-native";
import { Image } from "expo-image";
import images from "./images";

// Layout of the original splash illustration (designed on a 430pt-wide phone),
// rendered at any width by scaling every piece.
const PIECES = [
  ["barn", { top: 115, left: 193, width: 308, height: 259 }],
  ["mound", { top: 300, left: -379, width: 1087, height: 353 }],
  ["stacktall", { top: 409, left: -10, width: 217, height: 191 }],
  ["stackshort", { top: 480, left: 135, width: 205, height: 121 }],
  ["farmer", { top: 16, left: 134, width: 181, height: 345 }],
];

export default function FarmScene({ width = 360, style }) {
  const s = width / 430;
  return (
    <View
      style={[{ width, height: 600 * s, overflow: "hidden", position: "relative" }, style]}
      accessibilityRole="image"
      accessibilityLabel="A farmer standing in front of a barn with haystacks"
    >
      {PIECES.map(([name, box]) => (
        <Image
          key={name}
          source={images[name]}
          contentFit="fill"
          style={{
            position: "absolute",
            top: box.top * s,
            left: box.left * s,
            width: box.width * s,
            height: box.height * s,
          }}
        />
      ))}
    </View>
  );
}
