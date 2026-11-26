import { Effect, Schema } from "effect"
import { Store } from "spar"
import { Draft, Outcome, Problem } from "./contact.ts"
import { ContactServer } from "./server/ContactServer.ts"

const State = Schema.Struct({
  problems: Schema.Array(Problem),
  reference: Schema.String,
})

type State = typeof State.Type

const sendOutcome = Effect.fn("ContactStore.send")(function* (draft: Draft) {
  const server = yield* ContactServer

  return yield* server.sendMessage(draft).pipe(
    Effect.map((reference): Outcome => ({ reference, problems: [] })),
    Effect.catch((rejected) =>
      Effect.succeed<Outcome>({ reference: "", problems: rejected.problems }),
    ),
  )
})

export class ContactStore extends Store.Tag<ContactStore>()("contact/Contact", {
  state: State,
  initialState: { problems: [], reference: "" },
  actions: {
    checked: Store.action(Schema.Array(Problem), (state: State, problems): State => ({
      ...state,
      problems,
    })),
    restarted: Store.action(Schema.Void, (): State => ({
      problems: [],
      reference: "",
    })),
  },
  selectors: {
    problems: Store.selector(Schema.Array(Problem), (state: State) => state.problems),
    reference: Store.selector(Schema.String, (state: State) => state.reference),
  },
  tasks: {
    send: Store.task(Draft, {
      result: Outcome,
      run: (draft: Draft) => sendOutcome(draft).pipe(Effect.provide(ContactServer.layer)),
      finish: (state: State, outcome: Outcome): State => ({
        ...state,
        problems: outcome.problems,
        reference: outcome.reference,
      }),
      mode: "switch",
      refuses: ["checked", "send"],
    }),
  },
}) {}
