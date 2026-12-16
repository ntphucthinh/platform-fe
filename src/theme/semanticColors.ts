import { alpha, darken, getContrastRatio, lighten } from "@mui/material/styles";
import type { Theme } from "@mui/material/styles";
import type { SemanticTone } from "@/types/theme/color";

export function getSemanticColors(theme: Theme, tone: SemanticTone) {
  if (tone === "neutral") {
    return {
      color:
        theme.palette.mode === "dark"
          ? theme.palette.text.secondary
          : darken(theme.palette.text.secondary, 0.1),
      backgroundColor: theme.palette.action.hover,
      borderColor: theme.palette.divider,
    };
  }

  const palette = theme.palette[tone];
  const isDark = theme.palette.mode === "dark";

  return {
    color: isDark ? palette.light : darken(palette.dark, 0.2),
    backgroundColor: alpha(palette.main, isDark ? 0.14 : 0.1),
    borderColor: alpha(palette.main, isDark ? 0.4 : 0.3),
  };
}

export function getFilledSemanticColors(
  theme: Theme,
  tone: Exclude<SemanticTone, "neutral">,
) {
  const palette = theme.palette[tone];
  const backgroundColor =
    theme.palette.mode === "dark" ? palette.main : darken(palette.dark, 0.2);
  const { black, white } = theme.palette.common;

  return {
    backgroundColor,
    color:
      getContrastRatio(white, backgroundColor) >=
      getContrastRatio(black, backgroundColor)
        ? white
        : black,
  };
}

export function getAccentColors(theme: Theme, color: string) {
  const isDark = theme.palette.mode === "dark";

  return {
    color: isDark ? lighten(color, 0.45) : darken(color, 0.3),
    backgroundColor: alpha(color, isDark ? 0.14 : 0.1),
    borderColor: alpha(color, isDark ? 0.4 : 0.3),
  };
}
