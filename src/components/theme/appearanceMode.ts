import { createContext, useContext } from "react";

export type AppearanceMode = "light" | "dark";

export interface AppearanceModeContextValue {
  mode: AppearanceMode;
  toggleMode: () => void;
}

export const APPEARANCE_MODE_STORAGE_KEY = "platform_appearance_mode";

export const AppearanceModeContext = createContext<
  AppearanceModeContextValue | undefined
>(undefined);

export function getStoredAppearanceMode(): AppearanceMode {
  try {
    return window.localStorage.getItem(APPEARANCE_MODE_STORAGE_KEY) === "dark"
      ? "dark"
      : "light";
  } catch {
    return "light";
  }
}

export function useAppearanceMode(): AppearanceModeContextValue {
  const context = useContext(AppearanceModeContext);
  if (!context) {
    throw new Error("useAppearanceMode must be used within CustomThemeProvider");
  }
  return context;
}
