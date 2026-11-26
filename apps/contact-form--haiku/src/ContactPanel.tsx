import { Effect, Schema } from "effect"
import {
  Events,
  Reactive,
  Show,
  UiState,
  compose,
  withHandlers,
  withStore,
  withUiState,
} from "spar"
import { ContactStore } from "./ContactStore.ts"
import { noTopic, pageProblems, problemOf } from "./contact.ts"

export const ContactPanel = compose(
  withStore(ContactStore, (store) => ({
    problems: store.select.problems,
    reference: store.select.reference,
    sending: store.running.send,
    checks: store.commands.checked,
    restart: store.commands.restarted(),
    sendTask: store.tasks.send,
  })),
  withUiState("typedName", Schema.String, ""),
  withUiState("typedEmail", Schema.String, ""),
  withUiState("typedTopic", Schema.String, noTopic),
  withUiState("typedMessage", Schema.String, ""),
  withHandlers((props) => {
    const fieldOf = (field: string) => ({
      message: Reactive.map(props.problems, (all) => problemOf(all, field)),
      invalid: Reactive.map(props.problems, (all) => problemOf(all, field) !== ""),
    })

    return {
      nameProblem: fieldOf("name"),
      emailProblem: fieldOf("email"),
      topicProblem: fieldOf("topic"),
      messageProblem: fieldOf("message"),
      sendLabel: Reactive.map(props.sending, (busy) => (busy ? "Sending" : "Send")),
      onName: (value: string) => UiState.set(props.typedName, value),
      onEmail: (value: string) => UiState.set(props.typedEmail, value),
      onTopic: (value: string) => UiState.set(props.typedTopic, value),
      onMessage: (value: string) => UiState.set(props.typedMessage, value),
      onSend: Effect.gen(function* () {
        const draft = {
          name: yield* props.typedName.get,
          email: yield* props.typedEmail.get,
          topic: yield* props.typedTopic.get,
          message: yield* props.typedMessage.get,
        }
        const found = pageProblems(draft)

        yield* props.checks(found)

        if (found.length > 0) return

        return props.sendTask(draft)
      }),
      onAgain: Effect.gen(function* () {
        yield* UiState.set(props.typedName, "")
        yield* UiState.set(props.typedEmail, "")
        yield* UiState.set(props.typedTopic, noTopic)
        yield* UiState.set(props.typedMessage, "")
        yield* props.restart
      }),
    }
  }),
)((props) => (
  <section class="contact">
    <h1>Contact us</h1>
    <Show when={Reactive.map(props.reference, (ref) => ref === "")}>
      <form aria-label="Contact" onSubmit={Events.prevent(props.onSend)}>
        <div class="field">
          <label>
            Name
            <input
              type="text"
              aria-label="Name"
              aria-invalid={props.nameProblem.invalid}
              onInput={(event) => props.onName(event.currentTarget.value)}
            />
          </label>
          <Show when={props.nameProblem.invalid}>
            <p role="alert">{props.nameProblem.message}</p>
          </Show>
        </div>
        <div class="field">
          <label>
            Email
            <input
              type="text"
              aria-label="Email"
              aria-invalid={props.emailProblem.invalid}
              onInput={(event) => props.onEmail(event.currentTarget.value)}
            />
          </label>
          <Show when={props.emailProblem.invalid}>
            <p role="alert">{props.emailProblem.message}</p>
          </Show>
        </div>
        <div class="field">
          <label>
            Topic
            <select
              aria-label="Topic"
              aria-invalid={props.topicProblem.invalid}
              onChange={(event) => props.onTopic(event.currentTarget.value)}
            >
              <option>Choose a topic</option>
              <option>General question</option>
              <option>Billing</option>
              <option>Technical support</option>
            </select>
          </label>
          <Show when={props.topicProblem.invalid}>
            <p role="alert">{props.topicProblem.message}</p>
          </Show>
        </div>
        <div class="field">
          <label>
            Message
            <textarea
              aria-label="Message"
              aria-invalid={props.messageProblem.invalid}
              onInput={(event) => props.onMessage(event.currentTarget.value)}
            />
          </label>
          <Show when={props.messageProblem.invalid}>
            <p role="alert">{props.messageProblem.message}</p>
          </Show>
        </div>
        <button type="submit" disabled={props.sending}>
          {props.sendLabel}
        </button>
      </form>
    </Show>
    <Show when={Reactive.map(props.reference, (ref) => ref !== "")}>
      <div class="thanks">
        <h2>Thank you</h2>
        <p>{Reactive.map(props.reference, (ref) => `Your reference number is ${ref}.`)}</p>
        <button type="button" onClick={props.onAgain}>
          Send another message
        </button>
      </div>
    </Show>
  </section>
))

export const Contact = ContactStore.with(ContactPanel)
