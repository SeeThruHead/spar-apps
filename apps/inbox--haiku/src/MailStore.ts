import { Effect, Schema } from "effect"
import { Store } from "spar"
import { Folder } from "./domain.ts"
import { MailServer } from "./server/MailServer.ts"

const Change = Schema.Struct({ seq: Schema.Int, id: Schema.Int, folder: Folder })

const State = Schema.Struct({
  waiting: Schema.Array(Change),
  nextSeq: Schema.Int,
  sending: Schema.Boolean,
  toast: Schema.NullOr(Schema.Int),
  reads: Schema.Array(Schema.Int),
})

export type MailState = typeof State.Type

const initialState: MailState = {
  waiting: [],
  nextSeq: 1,
  sending: false,
  toast: null,
  reads: [],
}

export class MailStore extends Store.Tag<MailStore>()("inbox/MailStore", {
  state: State,
  initialState,
  actions: {
    archived: Store.action(
      Schema.Struct({ id: Schema.Int }),
      (state: MailState, { id }): MailState => ({
        ...state,
        waiting: [...state.waiting, { seq: state.nextSeq, id, folder: "Archive" }],
        nextSeq: state.nextSeq + 1,
        toast: id,
      }),
    ),
    undone: Store.action(
      Schema.Void,
      (state: MailState): MailState =>
        state.toast === null
          ? state
          : {
              ...state,
              waiting: [
                ...state.waiting,
                { seq: state.nextSeq, id: state.toast, folder: "Inbox" },
              ],
              nextSeq: state.nextSeq + 1,
              toast: null,
            },
      (state: MailState) => (state.toast === null ? "There is no archived message to undo" : null),
    ),
    toastExpired: Store.action(
      Schema.Int,
      (state: MailState, id: number): MailState => ({
        ...state,
        toast: state.toast === id ? null : state.toast,
      }),
    ),
    sendNext: Store.action(
      Schema.Void,
      (state: MailState): MailState => ({ ...state, sending: true }),
      (state: MailState) =>
        state.sending
          ? "A change is already on its way"
          : state.waiting.length === 0
            ? "Nothing is waiting to be sent"
            : null,
    ),
    answered: Store.action(
      Schema.Int,
      (state: MailState, seq: number): MailState => ({
        ...state,
        sending: false,
        waiting: state.waiting.filter((change) => change.seq !== seq),
      }),
    ),
    resumed: Store.action(
      Schema.Void,
      (state: MailState): MailState => ({ ...state, sending: false, toast: null }),
    ),
    opened: Store.action(
      Schema.Int,
      (state: MailState, id: number): MailState => ({ ...state, reads: [...state.reads, id] }),
      (state: MailState, id: number) =>
        state.reads.includes(id) ? "This message was already marked read" : null,
    ),
  },
  selectors: {
    snapshot: Store.selector(State, (state: MailState) => state),
    waiting: Store.selector(Schema.Int, (state: MailState) => state.waiting.length),
    toast: Store.selector(Schema.NullOr(Schema.Int), (state: MailState) => state.toast),
  },
}) {}

export const mailReactions = [
  Store.after(MailStore.actions.archived, (_payload, _state, send) =>
    send(MailStore.actions.sendNext, undefined),
  ),
  Store.after(MailStore.actions.undone, (_payload, _state, send) =>
    send(MailStore.actions.sendNext, undefined),
  ),
  Store.after(MailStore.actions.archived, (payload, _state, send) =>
    Effect.andThen(Effect.sleep("5 seconds"), send(MailStore.actions.toastExpired, payload.id)),
  ),
  Store.after(MailStore.actions.answered, (_seq, _state, send) =>
    send(MailStore.actions.sendNext, undefined),
  ),
  Store.after(MailStore.actions.resumed, (_payload, _state, send) =>
    send(MailStore.actions.sendNext, undefined),
  ),
  Store.after(
    MailStore.actions.sendNext,
    Effect.fnUntraced(function* (_payload, state: MailState, send) {
      const head = state.waiting.at(0)

      if (head === undefined) return

      const server = yield* MailServer

      yield* (head.folder === "Archive" ? server.archive(head.id) : server.unarchive(head.id))
      yield* send(MailStore.actions.answered, head.seq)
    }),
  ),
  Store.after(MailStore.actions.opened, (id) =>
    Effect.flatMap(Effect.service(MailServer), (server) => server.markRead(id)),
  ),
]
