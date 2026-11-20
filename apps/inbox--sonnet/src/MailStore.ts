import { Duration, Effect, Schema } from "effect"
import { Store } from "spar"
import { Folder } from "./domain.ts"
import type { Message } from "./domain.ts"
import { Server } from "./server/Server.ts"

const Change = Schema.Struct({ seq: Schema.Int, id: Schema.String, to: Folder })

const Settled = Schema.Struct({ id: Schema.String, to: Folder })

const State = Schema.Struct({
  queue: Schema.Array(Change),
  settled: Schema.Array(Settled),
  marked: Schema.Array(Schema.String),
  notice: Schema.NullOr(Schema.String),
  nextSeq: Schema.Int,
  sending: Schema.Boolean,
})

type State = typeof State.Type

const initialState: State = {
  queue: [],
  settled: [],
  marked: [],
  notice: null,
  nextSeq: 1,
  sending: false,
}

const settle = (state: State, seq: number): State => {
  const done = state.queue.find((change) => change.seq === seq)
  const queue = state.queue.filter((change) => change.seq !== seq)

  return done === undefined
    ? { ...state, queue, sending: false }
    : {
        ...state,
        queue,
        sending: false,
        settled: [
          ...state.settled.filter((entry) => entry.id !== done.id),
          { id: done.id, to: done.to },
        ],
      }
}

const syncText = (count: number): string => {
  if (count === 0) return "All changes saved"

  return count === 1 ? "Saving 1 change" : `Saving ${count} changes`
}

export class MailStore extends Store.Tag<MailStore>()("inbox/Mail", {
  state: State,
  initialState,
  actions: {
    archived: Store.action(
      Schema.String,
      (state: State, id: string): State => ({
        ...state,
        queue: [...state.queue, { seq: state.nextSeq, id, to: "Archive" }],
        nextSeq: state.nextSeq + 1,
        notice: id,
      }),
    ),
    undone: Store.action(
      Schema.Void,
      (state: State): State =>
        state.notice === null
          ? state
          : {
              ...state,
              queue: [...state.queue, { seq: state.nextSeq, id: state.notice, to: "Inbox" }],
              nextSeq: state.nextSeq + 1,
              notice: null,
            },
      (state) => (state.notice === null ? "Nothing to undo" : null),
    ),
    noticeExpired: Store.action(Schema.Void, (state: State): State => ({ ...state, notice: null })),
    markedRead: Store.action(
      Schema.String,
      (state: State, id: string): State => ({ ...state, marked: [...state.marked, id] }),
      (state, id) => (state.marked.includes(id) ? "Already marked as read" : null),
    ),
    sendStarted: Store.action(
      Schema.Void,
      (state: State): State => ({ ...state, sending: true }),
      (state) => {
        if (state.sending) return "A change is already being sent"

        return state.queue.length === 0 ? "No change is waiting" : null
      },
    ),
    delivered: Store.action(
      Schema.Int,
      (state: State, seq: number): State => settle(state, seq),
    ),
    resumed: Store.action(
      Schema.Void,
      (state: State): State => ({ ...state, sending: false, settled: [], notice: null }),
    ),
  },
  selectors: {
    mail: Store.selector(State, (state: State) => state),
    marked: Store.selector(Schema.Array(Schema.String), (state: State) => state.marked),
    sync: Store.selector(Schema.String, (state: State) => syncText(state.queue.length)),
    hasNotice: Store.selector(Schema.Boolean, (state: State) => state.notice !== null),
  },
}) {}

const folderOf = (message: Message, state: State): Folder => {
  const queued = state.queue.findLast((change) => change.id === message.id)
  const settled = state.settled.find((entry) => entry.id === message.id)

  return queued?.to ?? settled?.to ?? message.folder
}

export const effective = (
  messages: ReadonlyArray<Message>,
  state: State,
): ReadonlyArray<Message> =>
  messages.map((message) => ({
    ...message,
    read: message.read || state.marked.includes(message.id),
    folder: folderOf(message, state),
  }))

export const sendOnArchived = Store.after(
  MailStore.actions.archived,
  (_payload, _state: State, send) => send(MailStore.actions.sendStarted, undefined),
)

export const sendOnUndone = Store.after(
  MailStore.actions.undone,
  (_payload, _state: State, send) => send(MailStore.actions.sendStarted, undefined),
)

export const sendOnDelivered = Store.after(
  MailStore.actions.delivered,
  (_payload, _state: State, send) => send(MailStore.actions.sendStarted, undefined),
)

export const sendOnResumed = Store.after(
  MailStore.actions.resumed,
  (_payload, _state: State, send) => send(MailStore.actions.sendStarted, undefined),
)

export const sendHead = Store.after(
  MailStore.actions.sendStarted,
  Effect.fnUntraced(function* (_payload, state: State, send) {
    const head = state.queue[0]

    if (head === undefined) return

    const server = yield* Server

    yield* head.to === "Archive" ? server.archive(head.id) : server.unarchive(head.id)
    yield* send(MailStore.actions.delivered, head.seq)
  }),
)

export const tellsServerRead = Store.after(
  MailStore.actions.markedRead,
  (id, _state: State) => Effect.flatMap(Effect.service(Server), (server) => server.markRead(id)),
)

export const expiresNotice = Store.afterLatest(
  MailStore.actions.archived,
  (_payload, _state: State, send) =>
    Effect.andThen(
      Effect.sleep(Duration.seconds(5)),
      send(MailStore.actions.noticeExpired, undefined),
    ),
)

export const mailReactions = [
  sendOnArchived,
  sendOnUndone,
  sendOnDelivered,
  sendOnResumed,
  sendHead,
  tellsServerRead,
  expiresNotice,
]
