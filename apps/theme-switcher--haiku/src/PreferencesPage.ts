import { Effect, Stream } from "effect"
import { Events, Reactive, View } from "spar"
import { paint } from "./paint.ts"
import { PreferencesStore, readStored, statusText } from "./PreferencesStore.ts"
import { PreferencesView } from "./PreferencesView.tsx"

export const PreferencesPage = View.connect(
  Effect.fnUntraced(function* () {
    const store = yield* PreferencesStore
    const systemDark = yield* Events.mediaQuery("(prefers-color-scheme: dark)")
    const saved = yield* readStored

    yield* store.commands.restored(saved)

    const preferences = store.select.preferences
    const pair = yield* Reactive.zip(preferences, systemDark)

    yield* Effect.forkScoped(
      Stream.runForEach(pair.changes, ([now, dark]) => Effect.sync(() => paint(now, dark))),
    )

    return {
      status: Reactive.map(pair, ([now, dark]) => statusText(now, dark)),
      lightChecked: Reactive.map(preferences, (now) => now.theme === "light"),
      darkChecked: Reactive.map(preferences, (now) => now.theme === "dark"),
      systemChecked: Reactive.map(preferences, (now) => now.theme === "system"),
      compactChecked: Reactive.map(preferences, (now) => now.density === "compact"),
      comfortableChecked: Reactive.map(preferences, (now) => now.density === "comfortable"),
      fontSize: Reactive.map(preferences, (now) => String(now.fontSize)),
      onLight: store.commands.themeChosen("light"),
      onDark: store.commands.themeChosen("dark"),
      onSystem: store.commands.themeChosen("system"),
      onCompact: store.commands.densityChosen("compact"),
      onComfortable: store.commands.densityChosen("comfortable"),
      onFontSize: store.commands.fontSizeChosen,
      onSubmit: Effect.void,
      onReset: store.commands.reset(),
    }
  }),
)(PreferencesView)
