import { Effect, Schema } from "effect"
import { Store } from "spar"
import { Card, fullName } from "./people.ts"
import { Server } from "./server/Server.ts"

const State = Schema.Struct({
  hover: Schema.NullOr(Schema.Int),
  focus: Schema.NullOr(Schema.Int),
  open: Schema.NullOr(Schema.Int),
  calls: Schema.Int,
  fetching: Schema.Array(Schema.Int),
  cards: Schema.Record(Schema.String, Card),
})

type State = typeof State.Type

const initialState: State = {
  hover: null,
  focus: null,
  open: null,
  calls: 0,
  fetching: [],
  cards: {},
}

const cardOf = (state: State): Card | null =>
  state.open === null ? null : (state.cards[String(state.open)] ?? null)

const nameOf = (state: State): string => (state.open === null ? "" : fullName(state.open))

const needsCard = (state: State, id: number): boolean =>
  !(String(id) in state.cards) && !state.fetching.includes(id)

export class DirectoryStore extends Store.Tag<DirectoryStore>()("people/Directory", {
  state: State,
  initialState,
  actions: {
    pointerEntered: Store.action(
      Schema.Int,
      (state: State, id: number): State => ({ ...state, hover: id, open: id }),
    ),
    pointerLeft: Store.action(
      Schema.Int,
      (state: State, id: number): State => ({
        ...state,
        hover: state.hover === id ? null : state.hover,
        open: state.open === id && state.focus !== id ? null : state.open,
      }),
    ),
    focused: Store.action(
      Schema.Int,
      (state: State, id: number): State => ({ ...state, focus: id, open: id }),
    ),
    blurred: Store.action(
      Schema.Int,
      (state: State, id: number): State => ({
        ...state,
        focus: state.focus === id ? null : state.focus,
        open: state.open === id && state.hover !== id ? null : state.open,
      }),
    ),
    fetchStarted: Store.action(
      Schema.Int,
      (state: State, id: number): State => ({
        ...state,
        calls: state.calls + 1,
        fetching: [...state.fetching, id],
      }),
    ),
    fetched: Store.action(
      Schema.Struct({ id: Schema.Int, card: Card }),
      (state: State, { id, card }): State => ({
        ...state,
        fetching: state.fetching.filter((other) => other !== id),
        cards: { ...state.cards, [String(id)]: card },
      }),
    ),
  },
  selectors: {
    calls: Store.selector(Schema.Int, (state: State) => state.calls),
    isOpen: Store.selector(Schema.Boolean, (state: State) => state.open !== null),
    loading: Store.selector(
      Schema.Boolean,
      (state: State) => state.open !== null && cardOf(state) === null,
    ),
    loaded: Store.selector(Schema.Boolean, (state: State) => cardOf(state) !== null),
    name: Store.selector(Schema.String, nameOf),
    dialogName: Store.selector(Schema.String, (state: State) =>
      state.open === null ? "" : `${nameOf(state)} card`,
    ),
    email: Store.selector(Schema.String, (state: State) => `Email: ${cardOf(state)?.email ?? ""}`),
    team: Store.selector(Schema.String, (state: State) => `Team: ${cardOf(state)?.team ?? ""}`),
    office: Store.selector(
      Schema.String,
      (state: State) => `Office: ${cardOf(state)?.office ?? ""}`,
    ),
  },
}) {}

export const fetchOnHover = Store.after(
  DirectoryStore.actions.pointerEntered,
  Effect.fnUntraced(function* (id, state: State, send) {
    if (!needsCard(state, id)) return
    yield* send(DirectoryStore.actions.fetchStarted, id)
    const server = yield* Effect.service(Server)
    const card = yield* server.getCard(id)
    yield* send(DirectoryStore.actions.fetched, { id, card })
  }),
)

export const fetchOnFocus = Store.after(
  DirectoryStore.actions.focused,
  Effect.fnUntraced(function* (id, state: State, send) {
    if (!needsCard(state, id)) return
    yield* send(DirectoryStore.actions.fetchStarted, id)
    const server = yield* Effect.service(Server)
    const card = yield* server.getCard(id)
    yield* send(DirectoryStore.actions.fetched, { id, card })
  }),
)
