import { Schema } from "effect"
import { Store } from "spar"
import {
  Doc,
  MenuName,
  State,
  activate,
  activationRefusal,
  closeWith,
  countText,
  disabledLabels,
  highlightedLabel,
  initialState,
  moveHighlight,
  noMenuRefusal,
} from "./domain.ts"

export class DocsStore extends Store.Tag<DocsStore>()("toolbar-docs", {
  state: State,
  initialState,
  actions: {
    selected: Store.action(
      Schema.Int,
      (state: State, id: number): State => ({ ...state, selected: id }),
    ),
    menuToggled: Store.action(
      MenuName,
      (state: State, menu): State =>
        state.menu === menu
          ? closeWith(state, null)
          : { ...state, menu, highlighted: 0, restore: null },
    ),
    menuClosed: Store.action(
      Schema.Void,
      (state: State): State => closeWith(state, null),
      noMenuRefusal,
    ),
    escaped: Store.action(
      Schema.Void,
      (state: State): State => closeWith(state, state.menu),
      noMenuRefusal,
    ),
    highlightSet: Store.action(
      Schema.Int,
      (state: State, index: number): State => ({ ...state, highlighted: index }),
      noMenuRefusal,
    ),
    highlightMoved: Store.action(
      Schema.Int,
      (state: State, by: number): State => moveHighlight(state, by),
      noMenuRefusal,
    ),
    itemActivated: Store.action(
      Schema.String,
      (state: State, label: string): State => activate(state, label),
      (state: State, label: string) => activationRefusal(state, label),
    ),
    highlightActivated: Store.action(
      Schema.Void,
      (state: State): State => activate(state, highlightedLabel(state)),
      (state: State) => activationRefusal(state, highlightedLabel(state)),
    ),
  },
  selectors: {
    documents: Store.selector(Schema.Array(Doc), (state: State) => state.documents),
    selectedKey: Store.selector(Schema.String, (state: State) =>
      state.selected === null ? "" : String(state.selected),
    ),
    showCounts: Store.selector(Schema.Boolean, (state: State) => state.showCounts),
    menu: Store.selector(Schema.NullOr(MenuName), (state: State) => state.menu),
    restore: Store.selector(Schema.NullOr(MenuName), (state: State) => state.restore),
    highlightedLabel: Store.selector(Schema.String, (state: State) => highlightedLabel(state)),
    disabled: Store.selector(Schema.Array(Schema.String), (state: State) =>
      disabledLabels(state),
    ),
    countText: Store.selector(Schema.String, (state: State) => countText(state.documents.length)),
    emptyText: Store.selector(Schema.String, (state: State) =>
      state.documents.length === 0 ? "No documents" : "",
    ),
  },
}) {}
