import { Schema } from "effect"

export const Theme = Schema.Literals(["light", "dark", "system"])

export type Theme = typeof Theme.Type

export const Density = Schema.Literals(["compact", "comfortable"])

export type Density = typeof Density.Type

export const Prefs = Schema.Struct({
  theme: Theme,
  density: Density,
  fontSize: Schema.Finite,
})

export type Prefs = typeof Prefs.Type

export const defaults: Prefs = { theme: "system", density: "comfortable", fontSize: 16 }

export const minSize = 12

export const maxSize = 24

export const storageKey = "preferences"

const themeOf = (value: unknown): Theme =>
  value === "light" || value === "dark" || value === "system" ? value : defaults.theme

const densityOf = (value: unknown): Density =>
  value === "compact" || value === "comfortable" ? value : defaults.density

const sizeOf = (value: unknown): number =>
  typeof value === "number" && Number.isInteger(value) && value >= minSize && value <= maxSize
    ? value
    : defaults.fontSize

const fieldOf = (raw: unknown, key: string): unknown =>
  typeof raw === "object" && raw !== null && key in raw ? Reflect.get(raw, key) : undefined

export const fromStored = (raw: unknown): Prefs => ({
  theme: themeOf(fieldOf(raw, "theme")),
  density: densityOf(fieldOf(raw, "density")),
  fontSize: sizeOf(fieldOf(raw, "fontSize")),
})

const parse = (text: string | null): unknown => {
  try {
    return text === null ? null : JSON.parse(text)
  } catch {
    return null
  }
}

export const readStored = (): Prefs => {
  try {
    return fromStored(parse(localStorage.getItem(storageKey)))
  } catch {
    return defaults
  }
}

export const writeStored = (prefs: Prefs): void => {
  try {
    localStorage.setItem(
      storageKey,
      JSON.stringify({ theme: prefs.theme, density: prefs.density, fontSize: prefs.fontSize }),
    )
  } catch {
    return undefined
  }
}

export const clampSize = (size: number): number =>
  Number.isFinite(size) ? Math.min(maxSize, Math.max(minSize, Math.round(size))) : defaults.fontSize
