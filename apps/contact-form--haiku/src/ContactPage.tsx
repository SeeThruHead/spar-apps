import { Effect, Schema } from "effect"
import { Events, Reactive, Show, UiState, compose, withStore } from "spar"
import { ContactStore } from "./ContactStore.ts"
import { chooseTopic } from "./contact.ts"

const withDraft = Effect.fnUntraced(function* () {
  const store = yield* ContactStore
  const name = yield* UiState.make("name", Schema.String, "")
  const email = yield* UiState.make("email", Schema.String, "")
  const topic = yield* UiState.make("topic", Schema.String, chooseTopic)
  const message = yield* UiState.make("message", Schema.String, "")

  return {
    name,
    email,
    topic,
    message,
    onName: (value: string) => UiState.set(name, value),
    onEmail: (value: string) => UiState.set(email, value),
    onTopic: (value: string) => UiState.set(topic, value),
    onMessage: (value: string) => UiState.set(message, value),
    onSend: () =>
      Effect.gen(function* () {
        yield* store.commands.sendClicked({
          name: yield* name.get,
          email: yield* email.get,
          topic: yield* topic.get,
          message: yield* message.get,
        })
      }),
    onAgain: () =>
      Effect.gen(function* () {
        yield* UiState.set(name, "")
        yield* UiState.set(email, "")
        yield* UiState.set(topic, chooseTopic)
        yield* UiState.set(message, "")
        yield* store.commands.againClicked()
      }),
  }
})

export const ContactPage = compose(
  withStore(ContactStore, (store) => ({
    formShown: store.select.formShown,
    thanked: store.select.thanked,
    sending: store.select.sending,
    reference: store.select.reference,
    nameProblem: store.select.nameProblem,
    emailProblem: store.select.emailProblem,
    topicProblem: store.select.topicProblem,
    messageProblem: store.select.messageProblem,
  })),
  withDraft,
)((props) => (
  <main>
    <h1>Contact us</h1>
    <Show when={props.formShown}>
      <form aria-label="Contact" onSubmit={Events.prevent(props.onSend)}>
        <div class="field">
          <span>Name</span>
          <input
            type="text"
            aria-label="Name"
            value={props.name}
            aria-invalid={Reactive.map(props.nameProblem, (text) => text !== "")}
            onInput={(event) => props.onName(event.currentTarget.value)}
          />
          <Show when={Reactive.map(props.nameProblem, (text) => text !== "")}>
            <p role="alert">{props.nameProblem}</p>
          </Show>
        </div>
        <div class="field">
          <span>Email</span>
          <input
            type="text"
            aria-label="Email"
            value={props.email}
            aria-invalid={Reactive.map(props.emailProblem, (text) => text !== "")}
            onInput={(event) => props.onEmail(event.currentTarget.value)}
          />
          <Show when={Reactive.map(props.emailProblem, (text) => text !== "")}>
            <p role="alert">{props.emailProblem}</p>
          </Show>
        </div>
        <div class="field">
          <span>Topic</span>
          <select
            aria-label="Topic"
            value={props.topic}
            aria-invalid={Reactive.map(props.topicProblem, (text) => text !== "")}
            onChange={(event) => props.onTopic(event.currentTarget.value)}
          >
            <option>Choose a topic</option>
            <option>General question</option>
            <option>Billing</option>
            <option>Technical support</option>
          </select>
          <Show when={Reactive.map(props.topicProblem, (text) => text !== "")}>
            <p role="alert">{props.topicProblem}</p>
          </Show>
        </div>
        <div class="field">
          <span>Message</span>
          <textarea
            aria-label="Message"
            value={props.message}
            aria-invalid={Reactive.map(props.messageProblem, (text) => text !== "")}
            onInput={(event) => props.onMessage(event.currentTarget.value)}
          />
          <Show when={Reactive.map(props.messageProblem, (text) => text !== "")}>
            <p role="alert">{props.messageProblem}</p>
          </Show>
        </div>
        <button type="submit" disabled={props.sending}>
          {Reactive.map(props.sending, (busy) => (busy ? "Sending" : "Send"))}
        </button>
      </form>
    </Show>
    <Show when={props.thanked}>
      <section>
        <h2>Thank you</h2>
        <p>{Reactive.map(props.reference, (ref) => `Your reference number is ${ref}.`)}</p>
        <button type="button" onClick={props.onAgain}>
          Send another message
        </button>
      </section>
    </Show>
  </main>
))
