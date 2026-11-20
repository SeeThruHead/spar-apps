import { Effect, Schema } from "effect"
import { Store } from "spar"
import { Server } from "./server/Server.ts"

const Problems = Schema.Struct({
  name: Schema.String,
  email: Schema.String,
  topic: Schema.String,
  message: Schema.String,
})

type Problems = typeof Problems.Type

const State = Schema.Struct({
  name: Schema.String,
  email: Schema.String,
  topic: Schema.String,
  message: Schema.String,
  problems: Problems,
  phase: Schema.Literals(["editing", "sending", "sent"]),
  reference: Schema.String,
})

type State = typeof State.Type

const noProblems: Problems = { name: "", email: "", topic: "", message: "" }

const initialState: State = {
  name: "",
  email: "",
  topic: "",
  message: "",
  problems: noProblems,
  phase: "editing",
  reference: "",
}

const checked = (state: State): Problems => ({
  name: state.name.trim() === "" ? "Name is required" : "",
  email: state.email.includes("@") ? "" : "Email must contain @",
  topic: state.topic === "" ? "Choose a topic" : "",
  message:
    state.message.trim().length >= 10 ? "" : "Message must be at least 10 characters",
})

const clean = (problems: Problems): boolean =>
  problems.name === "" &&
  problems.email === "" &&
  problems.topic === "" &&
  problems.message === ""

const Answer = Schema.Struct({
  reference: Schema.String,
  emailProblem: Schema.String,
  messageProblem: Schema.String,
})

const whenNot =
  (phase: State["phase"], reason: string) =>
  (state: State): string | null =>
    state.phase === phase ? null : reason

export class ContactStore extends Store.Tag<ContactStore>()("contact/ContactStore", {
  state: State,
  initialState,
  actions: {
    nameChanged: Store.action(
      Schema.String,
      (state: State, name: string): State => ({ ...state, name }),
    ),
    emailChanged: Store.action(
      Schema.String,
      (state: State, email: string): State => ({ ...state, email }),
    ),
    topicChanged: Store.action(
      Schema.String,
      (state: State, topic: string): State => ({ ...state, topic }),
    ),
    messageChanged: Store.action(
      Schema.String,
      (state: State, message: string): State => ({ ...state, message }),
    ),
    sendClicked: Store.action(
      Schema.Void,
      (state: State): State => {
        const problems = checked(state)
        return { ...state, problems, phase: clean(problems) ? "sending" : "editing" }
      },
      whenNot("editing", "A message is already being sent"),
    ),
    answered: Store.action(
      Answer,
      (state: State, answer: typeof Answer.Type): State =>
        answer.reference === ""
          ? {
              ...state,
              problems: {
                ...noProblems,
                email: answer.emailProblem,
                message: answer.messageProblem,
              },
              phase: "editing",
            }
          : { ...state, problems: noProblems, phase: "sent", reference: answer.reference },
      whenNot("sending", "No message is being sent"),
    ),
    anotherRequested: Store.action(
      Schema.Void,
      (): State => initialState,
      whenNot("sent", "No message has been sent"),
    ),
  },
  selectors: {
    nameProblem: Store.selector(Schema.String, (state: State) => state.problems.name),
    emailProblem: Store.selector(Schema.String, (state: State) => state.problems.email),
    topicProblem: Store.selector(Schema.String, (state: State) => state.problems.topic),
    messageProblem: Store.selector(Schema.String, (state: State) => state.problems.message),
    sending: Store.selector(Schema.Boolean, (state: State) => state.phase === "sending"),
    sent: Store.selector(Schema.Boolean, (state: State) => state.phase === "sent"),
    editing: Store.selector(Schema.Boolean, (state: State) => state.phase !== "sent"),
    thanks: Store.selector(
      Schema.String,
      (state: State) => `Your reference number is ${state.reference}.`,
    ),
  },
}) {}

export const sendAfterClick = Store.after(
  ContactStore.actions.sendClicked,
  Effect.fnUntraced(function* (_payload, state: State, send) {
    if (!clean(checked(state))) return

    const server = yield* Server
    const answer = yield* server.sendMessage({
      name: state.name,
      email: state.email,
      topic: state.topic,
      message: state.message,
    })

    yield* send(ContactStore.actions.answered, answer)
  }),
)
