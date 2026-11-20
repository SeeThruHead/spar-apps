import { Effect, Schema } from "effect"
import { Store } from "spar"
import { Field, Problem, Values, pageProblems } from "./contact.ts"
import { ContactServer } from "./server/ContactServer.ts"

const State = Schema.Struct({
  phase: Schema.Literals(["editing", "sending", "sent"]),
  problems: Schema.Array(Problem),
  reference: Schema.String,
})

type State = typeof State.Type

const initialState: State = { phase: "editing", problems: [], reference: "" }

const checked = (state: State, values: Values): State => {
  const problems = pageProblems(values)

  return { ...state, problems, phase: problems.length === 0 ? "sending" : "editing" }
}

const whileEditing = (state: State): string | null =>
  state.phase === "editing" ? null : "The form is not open for sending"

const whileSending = (state: State): string | null =>
  state.phase === "sending" ? null : "No message is being sent"

const problemOf = (field: Field) => (state: State): string =>
  state.problems.find((found) => found.field === field)?.text ?? ""

export class ContactStore extends Store.Tag<ContactStore>()("contact/ContactStore", {
  state: State,
  initialState,
  actions: {
    sendClicked: Store.action(
      Values,
      (state: State, values: Values): State => checked(state, values),
      whileEditing,
    ),
    sent: Store.action(
      Schema.String,
      (state: State, reference: string): State => ({
        ...state,
        phase: "sent",
        problems: [],
        reference,
      }),
      whileSending,
    ),
    rejected: Store.action(
      Schema.Array(Problem),
      (state: State, problems: ReadonlyArray<Problem>): State => ({
        ...state,
        phase: "editing",
        problems,
      }),
      whileSending,
    ),
    againClicked: Store.action(
      Schema.Void,
      (): State => initialState,
      (state) => (state.phase === "sent" ? null : "The form has not been sent yet"),
    ),
  },
  selectors: {
    formShown: Store.selector(Schema.Boolean, (state: State) => state.phase !== "sent"),
    thanked: Store.selector(Schema.Boolean, (state: State) => state.phase === "sent"),
    sending: Store.selector(Schema.Boolean, (state: State) => state.phase === "sending"),
    reference: Store.selector(Schema.String, (state: State) => state.reference),
    nameProblem: Store.selector(Schema.String, problemOf("name")),
    emailProblem: Store.selector(Schema.String, problemOf("email")),
    topicProblem: Store.selector(Schema.String, problemOf("topic")),
    messageProblem: Store.selector(Schema.String, problemOf("message")),
  },
}) {}

export const sendReaction = Store.after(
  ContactStore.actions.sendClicked,
  Effect.fnUntraced(function* (values, _state: State, send) {
    if (pageProblems(values).length > 0) return

    const server = yield* ContactServer

    const reference = yield* Effect.catchTag(
      server.sendMessage(values),
      "ContactRejected",
      (rejected) =>
        Effect.andThen(
          Effect.orDie(send(ContactStore.actions.rejected, rejected.problems)),
          Effect.succeed(null),
        ),
    )

    if (reference === null) return

    yield* Effect.orDie(send(ContactStore.actions.sent, reference))
  }),
)
