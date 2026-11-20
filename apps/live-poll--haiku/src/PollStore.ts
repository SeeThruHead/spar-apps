import { Duration, Effect, Layer, Schema } from "effect"
import { KeyValueStore } from "effect/persistence"
import { Store } from "spar"
import { Answer, Choice, Counts, Row, rowsOf, totalText } from "./PollModel.ts"
import { castVote, readCounts } from "./server/poll.ts"

const State = Schema.Struct({
  phase: Schema.Literals(["notVoted", "voting", "voted"]),
  choice: Schema.NullOr(Choice),
  refused: Schema.Boolean,
  results: Schema.NullOr(Counts),
})

type State = typeof State.Type

const initialState: State = { phase: "notVoted", choice: null, refused: false, results: null }

const statusText = (state: State): string =>
  state.phase === "voting"
    ? "Sending your vote…"
    : state.choice === null
      ? "You have not voted yet."
      : `You voted for ${state.choice}.`

export class PollStore extends Store.Tag<PollStore>()("live-poll/Poll", {
  state: State,
  initialState,
  actions: {
    opened: Store.action(Schema.Void, (state: State): State => ({
      ...state,
      phase: state.choice === null ? "notVoted" : "voted",
      results: null,
    })),
    voteStarted: Store.action(
      Choice,
      (state: State): State => ({ ...state, phase: "voting", refused: false }),
      (state) => (state.phase === "voting" ? "A vote is already being sent" : null),
    ),
    voteAnswered: Store.action(
      Answer,
      (state: State, answer: Answer): State => ({
        ...state,
        phase: "voted",
        choice: answer.choice,
        refused: answer.outcome === "refused",
      }),
      (state) => (state.phase === "voting" ? null : "No vote is being sent"),
    ),
    resultsReceived: Store.action(
      Counts,
      (state: State, counts: Counts): State => ({ ...state, results: counts }),
    ),
  },
  selectors: {
    status: Store.selector(Schema.String, (state: State) => statusText(state)),
    voting: Store.selector(Schema.Boolean, (state: State) => state.phase === "voting"),
    refused: Store.selector(Schema.Boolean, (state: State) => state.refused),
    total: Store.selector(Schema.String, (state: State) => totalText(state.results)),
    rows: Store.selector(Schema.Array(Row), (state: State) => rowsOf(state.results)),
  },
}) {}

export const sending = Store.after(
  PollStore.actions.voteStarted,
  Effect.fnUntraced(function* (choice, _state: State, send) {
    yield* Effect.sleep(Duration.millis(300))
    yield* send(PollStore.actions.voteAnswered, castVote(choice))
  }),
)

export const streaming = Store.after(
  PollStore.actions.opened,
  Effect.fnUntraced(function* (_payload, _state: State, send) {
    yield* Effect.forever(
      Effect.gen(function* () {
        yield* Effect.sleep(Duration.seconds(1))
        yield* send(PollStore.actions.resultsReceived, readCounts())
      }),
    )
  }),
)

export const PollLayer = PollStore.layerDurable({}, [sending, streaming]).pipe(
  Layer.provide(KeyValueStore.layerStorage(() => localStorage)),
)
