// frontend/src/theme/ThemeContext.jsx
import { createContext, useContext } from "react";

export const ThemeContext = createContext(null);

export function useTheme() {
  const v = useContext(ThemeContext);
  if (!v) throw new Error("ThemeContext not found");
  return v;
}