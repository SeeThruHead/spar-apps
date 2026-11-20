import { Effect, Schema } from "effect"
import { Store } from "spar"
import { Change } from "./api.ts"
import { Server } from "./server/Server.ts"

const State = Schema.Struct({
  changes: Schema.Array(Change),
  answered: Schema.Int,
  sending: Schema.Boolean,
  readIds: Schema.Array(Schema.Int),
  toast: Schema.NullOr(Schema.Int),
})

type State = typeof State.Type

const initialState: State = { changes: [], answered: 0, sending: false, readIds: [], toast: null }

export class MailStore extends Store.Tag<MailStore>()("mail/MailStore", {
  state: State,
  initialState,
  actions: {
    resumed: Store.action(
      Schema.Void,
      (state: State): State => ({ ...state, sending: false, readIds: [], toast: null }),
    ),
    archived: Store.action(
      Schema.Struct({ id: Schema.Int }),
      (state: State, { id }): State => ({
        ...state,
        changes: [...state.changes, { id, folder: "Archive" }],
        toast: id,
      }),
    ),
    undone: Store.action(
      Schema.Void,
      (state: State): State =>
        state.toast === null
          ? state
          : {
              ...state,
              changes: [...state.changes, { id: state.toast, folder: "Inbox" }],
              toast: null,
            },
      (state: State) => (state.toast === null ? "There is nothing to undo" : null),
    ),
    toastDismissed: Store.action(Schema.Void, (state: State): State => ({ ...state, toast: null })),
    readMarked: Store.action(
      Schema.Struct({ id: Schema.Int }),
      (state: State, { id }): State => ({ ...state, readIds: [...state.readIds, id] }),
      (state: State, { id }) => (state.readIds.includes(id) ? "Already marked read" : null),
    ),
    sendStarted: Store.action(
      Schema.Void,
      (state: State): State => ({ ...state, sending: true }),
      (state: State) => {
        if (state.sending) return "A change is being sent"

        return state.answered >= state.changes.length ? "Nothing is waiting" : null
      },
    ),
    sendAnswered: Store.action(
      Schema.Void,
      (state: State): State => ({ ...state, answered: state.answered + 1, sending: false }),
      (state: State) => (state.sending ? null : "Nothing is being sent"),
    ),
  },
  selectors: {
    model: Store.selector(State, (state: State) => state),
    waiting: Store.selector(
      Schema.Int,
      (state: State) => state.changes.length - state.answered,
    ),
    hasToast: Store.selector(Schema.Boolean, (state: State) => state.toast !== null),
  },
}) {}

const kickAfterResumed = Store.after(
  MailStore.actions.resumed,
  (_payload, _state: State, send) =>
    Effect.ignore(send(MailStore.actions.sendStarted, undefined)),
)

const kickAfterArchived = Store.after(
  MailStore.actions.archived,
  (_payload, _state: State, send) =>
    Effect.ignore(send(MailStore.actions.sendStarted, undefined)),
)

const kickAfterUndone = Store.after(
  MailStore.actions.undone,
  (_payload, _state: State, send) =>
    Effect.ignore(send(MailStore.actions.sendStarted, undefined)),
)

const kickAfterAnswered = Store.after(
  MailStore.actions.sendAnswered,
  (_payload, _state: State, send) =>
    Effect.ignore(send(MailStore.actions.sendStarted, undefined)),
)

const sendChange = Store.after(
  MailStore.actions.sendStarted,
  Effect.fnUntraced(function* (_payload, state: State, send) {
    const server = yield* Server
    const change = state.changes[state.answered]

    if (change === undefined) return

    yield* change.folder === "Archive" ? server.archive(change.id) : server.unarchive(change.id)
    yield* send(MailStore.actions.sendAnswered, undefined)
  }),
)

const markReadOnServer = Store.after(
  MailStore.actions.readMarked,
  Effect.fnUntraced(function* ({ id }) {
    const server = yield* Server

    yield* server.markRead(id)
  }),
)

const dismissLater = Store.afterLatest(
  MailStore.actions.archived,
  (_payload, _state: State, send) =>
    Effect.andThen(Effect.sleep(5000), send(MailStore.actions.toastDismissed, undefined)),
)

export const MailStoreLive = MailStore.layerDurable({}, [
  kickAfterResumed,
  kickAfterArchived,
  kickAfterUndone,
  kickAfterAnswered,
  sendChange,
  markReadOnServer,
  dismissLater,
])
