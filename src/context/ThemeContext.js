import React, { createContext, useContext, useEffect, useState } from "react";
import AsyncStorage from "@react-native-async-storage/async-storage";

const ThemeContext = createContext(null);
const THEME_KEY = "foodie_theme";

const lightColors = {
  background: "#FFFDF8",
  surface: "#FFF7E8",
  card: "#FFFFFF",
  text: "#292524",
  muted: "#78716C",
  border: "#E7E5E4",
  primary: "#D97706",
  accent: "#F59E0B",
};

const darkColors = {
  background: "#171412",
  surface: "#211C18",
  card: "#2B2520",
  text: "#F5F0E8",
  muted: "#B8AAA0",
  border: "#443A32",
  primary: "#FBBF24",
  accent: "#F59E0B",
};

export function ThemeProvider({ children }) {
  const [isDark, setIsDark] = useState(false);

  useEffect(() => {
    let active = true;

    AsyncStorage.getItem(THEME_KEY)
      .then((savedTheme) => {
        if (active && savedTheme) {
          setIsDark(savedTheme === "dark");
        }
      })
      .catch((error) => {
        console.warn("Could not load theme preference:", error);
      });

    return () => {
      active = false;
    };
  }, []);

  const toggleTheme = async () => {
    const nextTheme = !isDark;
    setIsDark(nextTheme);

    try {
      await AsyncStorage.setItem(THEME_KEY, nextTheme ? "dark" : "light");
    } catch (error) {
      console.warn("Could not save theme preference:", error);
    }
  };

  const colors = isDark ? darkColors : lightColors;

  return (
    <ThemeContext.Provider value={{ isDark, colors, toggleTheme }}>
      {children}
    </ThemeContext.Provider>
  );
}

export function useTheme() {
  const context = useContext(ThemeContext);

  if (!context) {
    throw new Error("useTheme must be used inside ThemeProvider");
  }

  return context;
}
