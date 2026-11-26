import { Effect, Schema } from "effect"
import { Events, Reactive, Show, UiState, compose } from "spar"
import { ContactServer } from "./server/ContactServer.ts"
import type { Message, Problem } from "./server/ContactServer.ts"

const ProblemsState = Schema.Struct({
  name: Schema.String,
  email: Schema.String,
  topic: Schema.String,
  message: Schema.String,
})

type Problems = typeof ProblemsState.Type

const chooseTopic = "Choose a topic"

const noProblems: Problems = { name: "", email: "", topic: "", message: "" }

const pageProblems = (values: Message): Problems => ({
  name: values.name.trim() === "" ? "Name is required" : "",
  email: values.email.includes("@") ? "" : "Email must contain @",
  topic: values.topic === chooseTopic ? chooseTopic : "",
  message: values.message.trim().length < 10 ? "Message must be at least 10 characters" : "",
})

const anyProblem = (problems: Problems): boolean =>
  problems.name !== "" ||
  problems.email !== "" ||
  problems.topic !== "" ||
  problems.message !== ""

const textFor = (problems: ReadonlyArray<Problem>, field: Problem["field"]): string =>
  problems.find((problem) => problem.field === field)?.text ?? ""

const serverProblems = (problems: ReadonlyArray<Problem>): Problems => ({
  name: "",
  email: textFor(problems, "email"),
  topic: "",
  message: textFor(problems, "message"),
})

const withContact = Effect.fnUntraced(function* () {
  const server = yield* ContactServer
  const name = yield* UiState.make("name", Schema.String, "")
  const email = yield* UiState.make("email", Schema.String, "")
  const topic = yield* UiState.make("topic", Schema.String, chooseTopic)
  const message = yield* UiState.make("message", Schema.String, "")
  const problems = yield* UiState.make("problems", ProblemsState, noProblems)
  const sending = yield* UiState.make("sending", Schema.Boolean, false)
  const reference = yield* UiState.make("reference", Schema.String, "")

  const send = Effect.gen(function* () {
    const busy = yield* sending.get
    if (busy) return
    const typedName = yield* name.get
    const typedEmail = yield* email.get
    const typedTopic = yield* topic.get
    const typedMessage = yield* message.get
    const typed: Message = {
      name: typedName,
      email: typedEmail,
      topic: typedTopic,
      message: typedMessage,
    }
    const found = pageProblems(typed)
    yield* UiState.set(problems, found)
    if (anyProblem(found)) return
    yield* UiState.set(sending, true)
    const answer = yield* server.sendMessage(typed)
    yield* UiState.set(sending, false)
    if (answer._tag === "Rejected") {
      yield* UiState.set(problems, serverProblems(answer.problems))
      return
    }
    yield* UiState.set(reference, answer.reference)
  })

  return {
    name,
    email,
    topic,
    message,
    sending,
    onName: (value: string) => UiState.set(name, value),
    onEmail: (value: string) => UiState.set(email, value),
    onTopic: (value: string) => UiState.set(topic, value),
    onMessage: (value: string) => UiState.set(message, value),
    nameProblem: Reactive.map(problems, (now) => now.name),
    emailProblem: Reactive.map(problems, (now) => now.email),
    topicProblem: Reactive.map(problems, (now) => now.topic),
    messageProblem: Reactive.map(problems, (now) => now.message),
    nameInvalid: Reactive.map(problems, (now) => now.name !== ""),
    emailInvalid: Reactive.map(problems, (now) => now.email !== ""),
    topicInvalid: Reactive.map(problems, (now) => now.topic !== ""),
    messageInvalid: Reactive.map(problems, (now) => now.message !== ""),
    sendLabel: Reactive.map(sending, (busy) => (busy ? "Sending" : "Send")),
    formShown: Reactive.map(reference, (ref) => ref === ""),
    thanksShown: Reactive.map(reference, (ref) => ref !== ""),
    thanks: Reactive.map(reference, (ref) => `Your reference number is ${ref}.`),
    onSend: send,
    onAgain: [
      UiState.set(name, ""),
      UiState.set(email, ""),
      UiState.set(topic, chooseTopic),
      UiState.set(message, ""),
      UiState.set(problems, noProblems),
      UiState.set(reference, ""),
    ],
  }
})

export const ContactPage = compose(withContact)((props) => (
  <main>
    <h1>Contact us</h1>
    <Show when={props.formShown}>
      <form aria-label="Contact" onSubmit={Events.prevent(props.onSend)}>
        <p>
          <input
            type="text"
            aria-label="Name"
            value={props.name}
            aria-invalid={props.nameInvalid}
            onInput={(event) => props.onName(event.currentTarget.value)}
          />
        </p>
        <Show when={props.nameInvalid}>
          <p role="alert">{props.nameProblem}</p>
        </Show>
        <p>
          <input
            type="text"
            aria-label="Email"
            value={props.email}
            aria-invalid={props.emailInvalid}
            onInput={(event) => props.onEmail(event.currentTarget.value)}
          />
        </p>
        <Show when={props.emailInvalid}>
          <p role="alert">{props.emailProblem}</p>
        </Show>
        <p>
          <select
            aria-label="Topic"
            value={props.topic}
            aria-invalid={props.topicInvalid}
            onChange={(event) => props.onTopic(event.currentTarget.value)}
          >
            <option>Choose a topic</option>
            <option>General question</option>
            <option>Billing</option>
            <option>Technical support</option>
          </select>
        </p>
        <Show when={props.topicInvalid}>
          <p role="alert">{props.topicProblem}</p>
        </Show>
        <p>
          <textarea
            aria-label="Message"
            value={props.message}
            aria-invalid={props.messageInvalid}
            onInput={(event) => props.onMessage(event.currentTarget.value)}
          />
        </p>
        <Show when={props.messageInvalid}>
          <p role="alert">{props.messageProblem}</p>
        </Show>
        <p>
          <button type="submit" disabled={props.sending}>
            {props.sendLabel}
          </button>
        </p>
      </form>
    </Show>
    <Show when={props.thanksShown}>
      <section>
        <h2>Thank you</h2>
        <p>{props.thanks}</p>
        <button type="button" onClick={props.onAgain}>
          Send another message
        </button>
      </section>
    </Show>
  </main>
))
