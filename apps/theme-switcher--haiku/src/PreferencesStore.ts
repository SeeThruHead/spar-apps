import { Effect, Option, Schema } from "effect"
import { Store } from "spar"

export const Theme = Schema.Literals(["light", "dark", "system"])
export const Density = Schema.Literals(["compact", "comfortable"])

export const Preferences = Schema.Struct({
  theme: Theme,
  density: Density,
  fontSize: Schema.Int,
})

export type Theme = typeof Theme.Type
export type Density = typeof Density.Type
export type Preferences = typeof Preferences.Type

export const defaults: Preferences = { theme: "system", density: "comfortable", fontSize: 16 }

export const storageKey = "preferences"

const clampSize = (size: number): number => Math.min(24, Math.max(12, Math.round(size)))

export class PreferencesStore extends Store.Tag<PreferencesStore>()("theme/Preferences", {
  state: Preferences,
  initialState: defaults,
  actions: {
    themeChosen: Store.action(Theme, (state: Preferences, theme: Theme): Preferences => ({
      ...state,
      theme,
    })),
    densityChosen: Store.action(
      Density,
      (state: Preferences, density: Density): Preferences => ({ ...state, density }),
    ),
    fontSizeChosen: Store.action(
      Schema.Finite,
      (state: Preferences, size: number): Preferences => ({ ...state, fontSize: clampSize(size) }),
    ),
    restored: Store.action(
      Preferences,
      (_state: Preferences, saved: Preferences): Preferences => saved,
    ),
    reset: Store.action(Schema.Void, (): Preferences => defaults),
  },
  selectors: {
    preferences: Store.selector(Preferences, (state: Preferences) => state),
  },
}) {}

const save = (_payload: unknown, state: Preferences) =>
  Effect.sync(() => localStorage.setItem(storageKey, JSON.stringify(state)))

export const reactions = [
  Store.after(PreferencesStore.actions.themeChosen, save),
  Store.after(PreferencesStore.actions.densityChosen, save),
  Store.after(PreferencesStore.actions.fontSizeChosen, save),
  Store.after(PreferencesStore.actions.reset, save),
]

const isTheme = (value: unknown): value is Theme =>
  value === "light" || value === "dark" || value === "system"

const isDensity = (value: unknown): value is Density =>
  value === "compact" || value === "comfortable"

const isSize = (value: unknown): value is number =>
  typeof value === "number" && Number.isInteger(value) && value >= 12 && value <= 24

const pick = <A>(value: unknown, valid: (value: unknown) => value is A, fallback: A): A =>
  valid(value) ? value : fallback

const objectOf = (text: string | null): Readonly<Record<string, unknown>> => {
  if (text === null) return {}
  try {
    const value: unknown = JSON.parse(text)
    return Option.getOrElse(
      Schema.decodeUnknownOption(Schema.Record(Schema.String, Schema.Unknown))(value),
      (): Readonly<Record<string, unknown>> => ({}),
    )
  } catch {
    return {}
  }
}

export const parseStored = (text: string | null): Preferences => {
  const values = objectOf(text)
  return {
    theme: pick(values["theme"], isTheme, defaults.theme),
    density: pick(values["density"], isDensity, defaults.density),
    fontSize: pick(values["fontSize"], isSize, defaults.fontSize),
  }
}

export const readStored = Effect.sync(() => parseStored(localStorage.getItem(storageKey)))

export const themeInEffect = (preferences: Preferences, systemDark: boolean): "light" | "dark" =>
  preferences.theme === "system" ? (systemDark ? "dark" : "light") : preferences.theme

const themeLabel = (preferences: Preferences, systemDark: boolean): string => {
  const shown = themeInEffect(preferences, systemDark)
  return preferences.theme === "system"
    ? `System (${shown})`
    : shown === "dark"
      ? "Dark"
      : "Light"
}

const densityLabel = (preferences: Preferences): string =>
  preferences.density === "compact" ? "Compact" : "Comfortable"

export const statusText = (preferences: Preferences, systemDark: boolean): string =>
  `${themeLabel(preferences, systemDark)}, ${densityLabel(preferences)}, ${preferences.fontSize} px`
