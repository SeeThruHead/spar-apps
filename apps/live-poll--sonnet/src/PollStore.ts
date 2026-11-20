import { Effect, Schema } from "effect"
import { Store } from "spar"
import { Row, rowsOf, totalText } from "./poll.ts"
import { Server } from "./server/Server.ts"
import { readChoice, writeChoice } from "./server/storage.ts"

const State = Schema.Struct({
  phase: Schema.Literals(["notVoted", "voting", "voted"]),
  choice: Schema.NullOr(Schema.String),
  alert: Schema.Boolean,
  counts: Schema.NullOr(Schema.Array(Schema.Finite)),
})

type State = typeof State.Type

const saved = readChoice()

const initialState: State = {
  phase: saved === null ? "notVoted" : "voted",
  choice: saved,
  alert: false,
  counts: null,
}

const yourVote = (state: State): string => {
  if (state.phase === "voting") return "Sending your vote…"

  return state.phase === "voted" && state.choice !== null
    ? `You voted for ${state.choice}.`
    : "You have not voted yet."
}

export class PollStore extends Store.Tag<PollStore>()("poll/PollStore", {
  state: State,
  initialState,
  actions: {
    voteRequested: Store.action(
      Schema.String,
      (state: State): State => ({ ...state, phase: "voting", alert: false }),
      (state) => (state.phase === "voting" ? "Your vote is already being sent" : null),
    ),
    voteAccepted: Store.action(
      Schema.String,
      (state: State, option: string): State => ({
        ...state,
        phase: "voted",
        choice: option,
        alert: false,
      }),
    ),
    voteRefused: Store.action(
      Schema.String,
      (state: State, option: string): State => ({
        ...state,
        phase: "voted",
        choice: state.choice ?? option,
        alert: true,
      }),
    ),
    received: Store.action(
      Schema.Array(Schema.Finite),
      (state: State, counts: ReadonlyArray<number>): State => ({ ...state, counts }),
    ),
  },
  selectors: {
    yourVote: Store.selector(Schema.String, yourVote),
    busy: Store.selector(Schema.Boolean, (state: State) => state.phase === "voting"),
    alert: Store.selector(Schema.Boolean, (state: State) => state.alert),
    total: Store.selector(Schema.String, (state: State) => totalText(state.counts)),
    rows: Store.selector(Schema.Array(Row), (state: State) =>
      state.counts === null ? [] : rowsOf(state.counts),
    ),
  },
}) {}

export const castsVote = Store.after(
  PollStore.actions.voteRequested,
  Effect.fnUntraced(function* (option, _state: State, send) {
    const server = yield* Server
    const answer = yield* server.castVote(option)

    yield* answer === "accepted"
      ? send(PollStore.actions.voteAccepted, option)
      : send(PollStore.actions.voteRefused, option)
  }),
)

export const remembersVote = Store.after(PollStore.actions.voteAccepted, (option) =>
  Effect.sync(() => writeChoice(option)),
)
