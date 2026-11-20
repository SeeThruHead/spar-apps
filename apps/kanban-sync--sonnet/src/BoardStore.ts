import { Effect, Option, Schema } from "effect"
import { Store } from "spar"
import { Card, State, columnOf, initialState, placed, startable } from "./domain.ts"
import { Server } from "./server/Server.ts"
import { SyncStore } from "./SyncStore.ts"

const notStartable = (state: State, id: number): string | null => {
  if (state.inflight !== null) return "A move is already being sent"
  if (!state.online) return "The page is offline"

  return state.queue[0]?.id === id ? null : "That is not the oldest move"
}

export class BoardStore extends Store.Tag<BoardStore>()("kanban/BoardStore", {
  state: State,
  initialState,
  actions: {
    moved: Store.action(
      Schema.Struct({ card: Schema.String, to: Schema.String }),
      (state: State, { card, to }): State => ({
        ...state,
        cards: placed(state.cards, card, to),
        queue: [
          ...state.queue,
          { id: state.nextId, card, from: columnOf(state.cards, card) ?? to, to },
        ],
        nextId: state.nextId + 1,
      }),
    ),
    toggled: Store.action(
      Schema.Void,
      (state: State): State => ({ ...state, online: !state.online }),
    ),
    resumed: Store.action(Schema.Void, (state: State): State => ({ ...state, inflight: null })),
    started: Store.action(
      Schema.Struct({ id: Schema.Int }),
      (state: State, { id }): State => ({ ...state, inflight: id }),
      (state, { id }) => notStartable(state, id),
    ),
    answered: Store.action(
      Schema.Struct({ id: Schema.Int, ok: Schema.Boolean }),
      (state: State, { id, ok }): State => {
        const done = state.queue.find((move) => move.id === id)

        return {
          ...state,
          cards: ok || done === undefined ? state.cards : placed(state.cards, done.card, done.from),
          queue: state.queue.filter(
            (move) => move.id !== id && (ok || done === undefined || move.card !== done.card),
          ),
          inflight: null,
        }
      },
      (state, { id }) => (state.inflight === id ? null : "That move is not being sent"),
    ),
  },
  selectors: {
    cards: Store.selector(Schema.Array(Card), (state: State) => state.cards),
    online: Store.selector(Schema.Boolean, (state: State) => state.online),
    pending: Store.selector(Schema.Finite, (state: State) => state.queue.length),
  },
}) {}

const next = (state: State) => Option.fromNullishOr(startable(state))

const afterMoved = Store.after(BoardStore.actions.moved, (_payload, state: State, send) =>
  Option.match(next(state), {
    onNone: () => Effect.void,
    onSome: (move) => send(BoardStore.actions.started, { id: move.id }),
  }),
)

const afterToggled = Store.after(BoardStore.actions.toggled, (_payload, state: State, send) =>
  Option.match(next(state), {
    onNone: () => Effect.void,
    onSome: (move) => send(BoardStore.actions.started, { id: move.id }),
  }),
)

const afterResumed = Store.after(BoardStore.actions.resumed, (_payload, state: State, send) =>
  Option.match(next(state), {
    onNone: () => Effect.void,
    onSome: (move) => send(BoardStore.actions.started, { id: move.id }),
  }),
)

const afterAnswered = Store.after(BoardStore.actions.answered, (_payload, state: State, send) =>
  Option.match(next(state), {
    onNone: () => Effect.void,
    onSome: (move) => send(BoardStore.actions.started, { id: move.id }),
  }),
)

const sending = Store.after(
  BoardStore.actions.started,
  Effect.fnUntraced(function* ({ id }, state: State, send) {
    const server = yield* Server
    const sync = yield* SyncStore
    const move = state.queue.find((found) => found.id === id)

    if (move === undefined) return

    const answer = yield* server.move(move.card, move.to)

    yield* sync.commands.logged(`${answer.ok ? "Accepted" : "Refused"}: ${move.card} to ${move.to}`)
    yield* answer.ok
      ? Effect.void
      : sync.commands.toasted(
          `Could not move ${move.card}: it is locked by ${answer.lockedBy ?? "someone"}. The move was undone.`,
        )
    yield* send(BoardStore.actions.answered, { id, ok: answer.ok })
  }),
)

export const BoardStoreLive = BoardStore.layerDurable({}, [
  afterMoved,
  afterToggled,
  afterResumed,
  afterAnswered,
  sending,
])
