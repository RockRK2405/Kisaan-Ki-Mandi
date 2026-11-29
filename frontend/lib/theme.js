import { Platform } from "react-native";
import { MD3LightTheme, configureFonts } from "react-native-paper";

export const colors = {
  primary: "#1E7B34",
  primaryDark: "#145A26",
  primarySoft: "#E6F3E8",
  hero: "#CFEFD0",
  heroDeep: "#98E19A",
  accent: "#E9A100",
  accentSoft: "#FFF3D1",
  accentText: "#7A5200",
  bg: "#F4F6F0",
  surface: "#FFFFFF",
  text: "#1A2118",
  muted: "#5D6A5B",
  subtle: "#8A9488",
  border: "#E1E6DC",
  danger: "#C62828",
  dangerSoft: "#FDECEA",
  info: "#1565C0",
  infoSoft: "#E4EEFB",
};

const fontFamily = Platform.select({
  web: 'Inter, system-ui, -apple-system, "Segoe UI", Roboto, sans-serif',
  default: undefined,
});

export const theme = {
  ...MD3LightTheme,
  roundness: 4,
  fonts: fontFamily ? configureFonts({ config: { fontFamily } }) : MD3LightTheme.fonts,
  colors: {
    ...MD3LightTheme.colors,
    primary: colors.primary,
    onPrimary: "#FFFFFF",
    primaryContainer: colors.primarySoft,
    onPrimaryContainer: colors.primaryDark,
    secondary: colors.accent,
    onSecondary: "#FFFFFF",
    secondaryContainer: colors.accentSoft,
    onSecondaryContainer: colors.accentText,
    background: colors.bg,
    surface: colors.surface,
    surfaceVariant: "#EEF2EA",
    onSurface: colors.text,
    onSurfaceVariant: colors.muted,
    outline: "#C3CBBE",
    outlineVariant: colors.border,
    error: colors.danger,
    errorContainer: colors.dangerSoft,
    elevation: {
      ...MD3LightTheme.colors.elevation,
      level1: "#FFFFFF",
      level2: "#FFFFFF",
      level3: "#FBFCF9",
    },
  },
};

export const shadow = Platform.select({
  web: { boxShadow: "0 1px 2px rgba(20, 40, 20, 0.06), 0 4px 16px rgba(20, 40, 20, 0.06)" },
  default: { elevation: 2, shadowColor: "#000", shadowOpacity: 0.08, shadowRadius: 8, shadowOffset: { width: 0, height: 2 } },
});
