import { Effect, Stream } from "effect"
import { Events, Reactive, View } from "spar"
import { type Density, type Prefs, writeStored } from "./Prefs.ts"
import { PrefsStore } from "./PrefsStore.ts"
import { PreferencesView } from "./PreferencesView.tsx"

type Appearance = {
  readonly theme: "light" | "dark"
  readonly density: Density
  readonly fontSize: number
}

const capital = (word: string): string => word.charAt(0).toUpperCase() + word.slice(1)

const effectiveTheme = (prefs: Prefs, dark: boolean): "light" | "dark" =>
  prefs.theme === "system" ? (dark ? "dark" : "light") : prefs.theme

const appearanceOf = ([prefs, dark]: readonly [Prefs, boolean]): Appearance => ({
  theme: effectiveTheme(prefs, dark),
  density: prefs.density,
  fontSize: prefs.fontSize,
})

const statusOf = ([prefs, dark]: readonly [Prefs, boolean]): string =>
  `${prefs.theme === "system" ? `System (${effectiveTheme(prefs, dark)})` : capital(prefs.theme)}, ${capital(prefs.density)}, ${prefs.fontSize} px`

const apply = (appearance: Appearance) =>
  Effect.sync(() => {
    const root = document.documentElement

    root.setAttribute("data-theme", appearance.theme)
    root.setAttribute("data-density", appearance.density)
    root.style.fontSize = `${appearance.fontSize}px`
  })

const save = (prefs: Prefs) => Effect.sync(() => writeStored(prefs))

export const Preferences = View.connect(
  Effect.fnUntraced(function* () {
    const store = yield* PrefsStore
    const dark = yield* Events.mediaQuery("(prefers-color-scheme: dark)")
    const both = yield* Reactive.zip(store.select.prefs, dark)
    const appearance = Reactive.map(both, appearanceOf)

    yield* Effect.forkScoped(Stream.runForEach(appearance.changes, apply))
    yield* Effect.forkScoped(
      Stream.runForEach(Stream.drop(store.select.prefs.changes, 1), save),
    )

    return {
      lightChecked: Reactive.map(store.select.theme, (theme) => theme === "light"),
      darkChecked: Reactive.map(store.select.theme, (theme) => theme === "dark"),
      systemChecked: Reactive.map(store.select.theme, (theme) => theme === "system"),
      compactChecked: Reactive.map(store.select.density, (density) => density === "compact"),
      comfortableChecked: Reactive.map(
        store.select.density,
        (density) => density === "comfortable",
      ),
      size: Reactive.map(store.select.fontSize, String),
      status: Reactive.map(both, statusOf),
      onLight: store.commands.themeChanged("light"),
      onDark: store.commands.themeChanged("dark"),
      onSystem: store.commands.themeChanged("system"),
      onCompact: store.commands.densityChanged("compact"),
      onComfortable: store.commands.densityChanged("comfortable"),
      onSize: store.commands.fontSizeChanged,
      onReset: store.commands.reset(),
    }
  }),
)(PreferencesView)
