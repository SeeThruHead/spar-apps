import { Effect, Schema } from "effect"
import { Store } from "spar"
import { MailServer } from "./server/MailServer.ts"

const ViewState = Schema.Struct({
  read: Schema.Array(Schema.Number),
  toasts: Schema.Array(Schema.Number),
})

export type ViewState = typeof ViewState.Type

const initialView: ViewState = { read: [], toasts: [] }

export class ViewStore extends Store.Tag<ViewStore>()("mail/View", {
  state: ViewState,
  initialState: initialView,
  actions: {
    opened: Store.action(Schema.Number, (state: ViewState): ViewState => state),
    markedRead: Store.action(
      Schema.Number,
      (state: ViewState, id: number): ViewState => ({ ...state, read: [...state.read, id] }),
    ),
    toasted: Store.action(
      Schema.Number,
      (state: ViewState, id: number): ViewState => ({ ...state, toasts: [id] }),
    ),
    toastHidden: Store.action(
      Schema.Void,
      (state: ViewState): ViewState => ({ ...state, toasts: [] }),
    ),
  },
  selectors: {
    read: Store.selector(Schema.Array(Schema.Number), (state: ViewState) => state.read),
    toasts: Store.selector(Schema.Array(Schema.Number), (state: ViewState) => state.toasts),
  },
}) {}

export const checksRead = Store.after(
  ViewStore.actions.opened,
  Effect.fnUntraced(function* (id: number, state: ViewState, send) {
    if (state.read.includes(id)) return

    const server = yield* Effect.service(MailServer)
    const found = yield* server.getMessage(id)

    if (found === null || found.read) return

    yield* send(ViewStore.actions.markedRead, id)
    yield* server.markRead(id)
  }),
)

export const expiresToast = Store.afterLatest(
  ViewStore.actions.toasted,
  Effect.fnUntraced(function* (_id: number, _state: ViewState, send) {
    yield* Effect.sleep("5 seconds")
    yield* send(ViewStore.actions.toastHidden, undefined)
  }),
)
