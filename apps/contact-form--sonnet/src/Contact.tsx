import { Effect, Schema } from "effect"
import { Events, Reactive, Show, UiState, compose } from "spar"
import { Server } from "./server/Server.ts"
import type { Problem } from "./server/Server.ts"

const noTopic = ""

type Outcome = { readonly ref: string; readonly problems: ReadonlyArray<Problem> }

const problemFor = (problems: ReadonlyArray<Problem>, field: string): string =>
  problems.find((problem) => problem.field === field)?.text ?? ""

const localProblems = (
  name: string,
  email: string,
  topic: string,
  message: string,
): ReadonlyArray<Problem> => [
  ...(name.trim() === "" ? [{ field: "name", text: "Name is required" }] : []),
  ...(email.includes("@") ? [] : [{ field: "email", text: "Email must contain @" }]),
  ...(topic === noTopic ? [{ field: "topic", text: "Choose a topic" }] : []),
  ...(message.trim().length >= 10
    ? []
    : [{ field: "message", text: "Message must be at least 10 characters" }]),
]

const present = (text: string): boolean => text !== ""

const withContact = Effect.fnUntraced(function* () {
  const server = yield* Server
  const name = yield* UiState.make("name", Schema.String, "")
  const email = yield* UiState.make("email", Schema.String, "")
  const topic = yield* UiState.make("topic", Schema.String, noTopic)
  const message = yield* UiState.make("message", Schema.String, "")
  const nameError = yield* UiState.make("nameError", Schema.String, "")
  const emailError = yield* UiState.make("emailError", Schema.String, "")
  const topicError = yield* UiState.make("topicError", Schema.String, "")
  const messageError = yield* UiState.make("messageError", Schema.String, "")
  const sending = yield* UiState.make("sending", Schema.Boolean, false)
  const reference = yield* UiState.make("reference", Schema.String, "")

  const showProblems = Effect.fnUntraced(function* (problems: ReadonlyArray<Problem>) {
    yield* UiState.set(nameError, problemFor(problems, "name"))
    yield* UiState.set(emailError, problemFor(problems, "email"))
    yield* UiState.set(topicError, problemFor(problems, "topic"))
    yield* UiState.set(messageError, problemFor(problems, "message"))
  })

  const field = (data: FormData, key: string): string => {
    const value = data.get(key)

    return typeof value === "string" ? value : ""
  }

  const send = Effect.fnUntraced(function* (formElement: HTMLFormElement) {
    const data = new FormData(formElement)

    yield* showProblems([])

    const values = {
      name: field(data, "name"),
      email: field(data, "email"),
      topic: field(data, "topic"),
      message: field(data, "message"),
    }
    const found = localProblems(values.name, values.email, values.topic, values.message)

    if (found.length > 0) return yield* showProblems(found)

    yield* UiState.set(sending, true)

    const accepted = (ref: string): Outcome => ({ ref, problems: [] })
    const outcome = yield* server.sendMessage(values).pipe(
      Effect.map(accepted),
      Effect.catchTag("Rejected", (rejected) =>
        Effect.succeed<Outcome>({ ref: "", problems: rejected.problems }),
      ),
    )

    yield* UiState.set(sending, false)
    yield* showProblems(outcome.problems)
    yield* UiState.set(reference, outcome.ref)
  })

  const again = Effect.gen(function* () {
    yield* UiState.set(name, "")
    yield* UiState.set(email, "")
    yield* UiState.set(topic, noTopic)
    yield* UiState.set(message, "")
    yield* UiState.set(reference, "")
    yield* showProblems([])
  })

  return {
    name,
    email,
    topic,
    message,
    nameError,
    emailError,
    topicError,
    messageError,
    nameInvalid: Reactive.map(nameError, present),
    emailInvalid: Reactive.map(emailError, present),
    topicInvalid: Reactive.map(topicError, present),
    messageInvalid: Reactive.map(messageError, present),
    topicIsNone: Reactive.map(topic, (now) => now === noTopic),
    topicIsGeneral: Reactive.map(topic, (now) => now === "General question"),
    topicIsBilling: Reactive.map(topic, (now) => now === "Billing"),
    topicIsSupport: Reactive.map(topic, (now) => now === "Technical support"),
    label: Reactive.map(sending, (now) => (now ? "Sending" : "Send")),
    sending,
    showForm: Reactive.map(reference, (now) => now === ""),
    showThanks: Reactive.map(reference, present),
    thanks: Reactive.map(reference, (now) => `Your reference number is ${now}.`),
    onName: (value: string) => UiState.set(name, value),
    onEmail: (value: string) => UiState.set(email, value),
    onTopic: (value: string) => UiState.set(topic, value),
    onMessage: (value: string) => UiState.set(message, value),
    onSend: send,
    onAgain: again,
  }
})

export const Contact = compose(withContact)((props) => (
  <main>
    <h1>Contact us</h1>
    <Show when={props.showForm}>
      <form
        aria-label="Contact"
        onSubmit={(event) => [Events.cancel(event), props.onSend(event.currentTarget)]}
      >
        <div class="field">
          <span class="label">Name</span>
          <input
            type="text"
            name="name"
            aria-label="Name"
            aria-invalid={props.nameInvalid}
            value={props.name}
            onInput={(event) => props.onName(event.currentTarget.value)}
          />
          <Show when={props.nameInvalid}>
            <p role="alert">{props.nameError}</p>
          </Show>
        </div>
        <div class="field">
          <span class="label">Email</span>
          <input
            type="text"
            name="email"
            aria-label="Email"
            aria-invalid={props.emailInvalid}
            value={props.email}
            onInput={(event) => props.onEmail(event.currentTarget.value)}
          />
          <Show when={props.emailInvalid}>
            <p role="alert">{props.emailError}</p>
          </Show>
        </div>
        <div class="field">
          <span class="label">Topic</span>
          <select
            name="topic"
            aria-label="Topic"
            aria-invalid={props.topicInvalid}
            onChange={(event) => props.onTopic(event.currentTarget.value)}
          >
            <option value="" selected={props.topicIsNone}>
              Choose a topic
            </option>
            <option value="General question" selected={props.topicIsGeneral}>
              General question
            </option>
            <option value="Billing" selected={props.topicIsBilling}>
              Billing
            </option>
            <option value="Technical support" selected={props.topicIsSupport}>
              Technical support
            </option>
          </select>
          <Show when={props.topicInvalid}>
            <p role="alert">{props.topicError}</p>
          </Show>
        </div>
        <div class="field">
          <span class="label">Message</span>
          <textarea
            name="message"
            aria-label="Message"
            aria-invalid={props.messageInvalid}
            value={props.message}
            onInput={(event) => props.onMessage(event.currentTarget.value)}
          />
          <Show when={props.messageInvalid}>
            <p role="alert">{props.messageError}</p>
          </Show>
        </div>
        <button type="submit" disabled={props.sending}>
          {props.label}
        </button>
      </form>
    </Show>
    <Show when={props.showThanks}>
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
