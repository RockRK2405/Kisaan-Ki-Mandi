import React from "react";
import { Image } from "expo-image";
import images from "./images";

export default function Logo({ height = 44, style }) {
  return (
    <Image
      source={images.logo}
      contentFit="contain"
      style={[{ height, width: (height * 420) / 153 }, style]}
      accessibilityLabel="Kisaan e-Mandi"
    />
  );
}
