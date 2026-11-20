import { Effect, Schema } from "effect"
import { Store } from "spar"
import { NotesStore } from "./NotesStore.ts"
import { Server } from "./server/Server.ts"

const State = Schema.Struct({
  phase: Schema.Literals(["idle", "calling", "waiting"]),
})

type State = typeof State.Type

const initialState: State = { phase: "idle" }

type Woke = { readonly force: boolean }

const refusal = (state: State, payload: Woke): string | null => {
  if (state.phase === "calling") return "A call is already under way"

  return state.phase === "waiting" && !payload.force ? "Waiting to send again" : null
}

export class SendStore extends Store.Tag<SendStore>()("offline/SendStore", {
  state: State,
  initialState,
  actions: {
    woke: Store.action(
      Schema.Struct({ force: Schema.Boolean }),
      (): State => ({ phase: "calling" }),
      refusal,
    ),
    failed: Store.action(Schema.Void, (): State => ({ phase: "waiting" })),
    finished: Store.action(Schema.Void, (): State => ({ phase: "idle" })),
  },
  selectors: {
    phase: Store.selector(Schema.String, (state: State) => state.phase),
  },
}) {}

export const sendChanges = Store.afterLatest(
  SendStore.actions.woke,
  Effect.fnUntraced(function* (_payload, _state: State, send) {
    const notes = yield* NotesStore
    const server = yield* Server
    const head = (yield* notes.select.queue.get).at(0)

    if (head === undefined) return yield* send(SendStore.actions.finished, undefined)

    const call =
      head.kind === "save"
        ? server.saveNote({
            id: head.id,
            title: head.title,
            body: head.body,
            idempotencyKey: head.key,
          })
        : server.deleteNote({ id: head.id, idempotencyKey: head.key })

    const delivered = yield* Effect.match(call, {
      onFailure: () => false,
      onSuccess: () => true,
    })

    if (!delivered) {
      yield* send(SendStore.actions.failed, undefined)
      yield* Effect.sleep("1000 millis")
      return yield* send(SendStore.actions.woke, { force: true })
    }

    yield* notes.commands.sent({ key: head.key })
    yield* send(SendStore.actions.finished, undefined)
    return yield* send(SendStore.actions.woke, { force: false })
  }),
)

export const SendStoreLive = SendStore.layer([sendChanges])
