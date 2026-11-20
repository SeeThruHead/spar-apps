import { type Preferences, themeInEffect } from "./PreferencesStore.ts"

export const paint = (preferences: Preferences, systemDark: boolean): void => {
  const root = document.documentElement
  root.setAttribute("data-theme", themeInEffect(preferences, systemDark))
  root.setAttribute("data-density", preferences.density)
  root.style.setProperty("font-size", `${preferences.fontSize}px`)
}
