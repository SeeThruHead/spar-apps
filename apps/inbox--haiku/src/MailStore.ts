import { Effect, Schema } from "effect"
import { Store } from "spar"
import { Folder } from "./domain.ts"
import { MailServer } from "./server/MailServer.ts"

const Move = Schema.Struct({
  seq: Schema.Int,
  id: Schema.Int,
  folder: Folder,
  sent: Schema.Boolean,
})

const MailState = Schema.Struct({
  moves: Schema.Array(Move),
  phase: Schema.Literals(["idle", "sending"]),
})

export type Move = typeof Move.Type

export type MailState = typeof MailState.Type

const initialMail: MailState = { moves: [], phase: "idle" }

export class MailStore extends Store.Tag<MailStore>()("mail/Mail", {
  state: MailState,
  initialState: initialMail,
  actions: {
    moved: Store.action(
      Schema.Struct({ id: Schema.Int, folder: Folder }),
      (state: MailState, change): MailState => ({
        moves: [
          ...state.moves,
          { seq: state.moves.length, id: change.id, folder: change.folder, sent: false },
        ],
        phase: "sending",
      }),
    ),
    answered: Store.action(Schema.Int, (state: MailState, seq: number): MailState => ({
      moves: state.moves.map((move) => (move.seq === seq ? { ...move, sent: true } : move)),
      phase: "idle",
    })),
    resumed: Store.action(
      Schema.Void,
      (state: MailState): MailState => ({ ...state, phase: "sending" }),
    ),
    settled: Store.action(
      Schema.Void,
      (state: MailState): MailState => ({ ...state, phase: "idle" }),
    ),
  },
  selectors: {
    moves: Store.selector(Schema.Array(Move), (state: MailState) => state.moves),
    waiting: Store.selector(
      Schema.Int,
      (state: MailState) => state.moves.filter((move) => !move.sent).length,
    ),
  },
  phases: {
    of: (state: MailState) => state.phase,
    accepts: {
      idle: ["moved", "resumed"],
      sending: ["moved", "answered", "settled"],
    },
    internal: ["answered", "resumed", "settled"],
  },
}) {}

export const sendsMoves = Store.during("sending", (state: MailState, send) =>
  Effect.gen(function* () {
    const next = state.moves.find((move) => !move.sent)

    if (next === undefined) return yield* send(MailStore.actions.settled, undefined)

    const server = yield* Effect.service(MailServer)
    const call = next.folder === "Archive" ? server.archive(next.id) : server.unarchive(next.id)

    yield* call

    return yield* send(MailStore.actions.answered, next.seq)
  }),
)

export const resumesMoves = Store.after(
  MailStore.actions.answered,
  Effect.fnUntraced(function* (_seq: number, state: MailState, send) {
    if (state.moves.some((move) => !move.sent)) yield* send(MailStore.actions.resumed, undefined)
  }),
)
