import { Schema } from "effect"
import { Store } from "spar"
import { Density, Prefs, Theme, clampSize, defaults, readStored } from "./Prefs.ts"

type State = Prefs

export class PrefsStore extends Store.Tag<PrefsStore>()("prefs/PrefsStore", {
  state: Prefs,
  initialState: readStored(),
  actions: {
    themeChanged: Store.action(Theme, (state: State, theme: Theme): State => ({ ...state, theme })),
    densityChanged: Store.action(
      Density,
      (state: State, density: Density): State => ({ ...state, density }),
    ),
    fontSizeChanged: Store.action(
      Schema.Finite,
      (state: State, size: number): State => ({ ...state, fontSize: clampSize(size) }),
    ),
    reset: Store.action(Schema.Void, (): State => defaults),
  },
  selectors: {
    prefs: Store.selector(Prefs, (state: State) => state),
    theme: Store.selector(Theme, (state: State) => state.theme),
    density: Store.selector(Density, (state: State) => state.density),
    fontSize: Store.selector(Schema.Finite, (state: State) => state.fontSize),
  },
}) {}
