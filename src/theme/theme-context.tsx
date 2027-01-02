import { DarkTheme, DefaultTheme, type Theme as NavigationTheme } from "expo-router";
import { createContext, useContext, useMemo, type ReactNode } from "react";
import { useColorScheme } from "react-native";

import { makeTheme, type Theme } from "./theme";

const ThemeContext = createContext<Theme>(makeTheme("light"));

export function ThemeProvider({ children }: { children: ReactNode }) {
  const scheme = useColorScheme() === "dark" ? "dark" : "light";
  const theme = useMemo(() => makeTheme(scheme), [scheme]);
  return <ThemeContext.Provider value={theme}>{children}</ThemeContext.Provider>;
}

export function useTheme(): Theme {
  return useContext(ThemeContext);
}

/**
 * The React Navigation theme behind expo-router's native stack and tabs. It
 * decides the nav bar's interface style and the colour painted behind
 * transparent headers and the tab bar, so it must match our palette.
 */
export function makeNavigationTheme(theme: Theme): NavigationTheme {
  const base = theme.dark ? DarkTheme : DefaultTheme;
  return {
    ...base,
    colors: {
      ...base.colors,
      primary: theme.colors.accent,
      background: theme.colors.background,
      card: theme.colors.background,
      text: theme.colors.text,
      border: theme.colors.separator,
      notification: theme.colors.accent,
    },
  };
}
