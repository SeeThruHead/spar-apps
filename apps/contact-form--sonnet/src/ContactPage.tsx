import { Events, Reactive, Show, compose, withStore } from "spar"
import { ContactStore, sendAfterClick } from "./ContactStore.ts"

const present = (problem: string): boolean => problem !== ""

const ContactPanel = compose(
  withStore(ContactStore, (store) => ({
    nameProblem: store.select.nameProblem,
    emailProblem: store.select.emailProblem,
    topicProblem: store.select.topicProblem,
    messageProblem: store.select.messageProblem,
    hasNameProblem: Reactive.map(store.select.nameProblem, present),
    hasEmailProblem: Reactive.map(store.select.emailProblem, present),
    hasTopicProblem: Reactive.map(store.select.topicProblem, present),
    hasMessageProblem: Reactive.map(store.select.messageProblem, present),
    sending: store.select.sending,
    label: Reactive.map(store.select.sending, (sending) => (sending ? "Sending" : "Send")),
    editing: store.select.editing,
    sent: store.select.sent,
    thanks: store.select.thanks,
    onName: store.commands.nameChanged,
    onEmail: store.commands.emailChanged,
    onTopic: store.commands.topicChanged,
    onMessage: store.commands.messageChanged,
    onSend: store.commands.sendClicked(),
    onAnother: store.commands.anotherRequested(),
  })),
)((props) => (
  <main>
    <h1>Contact us</h1>
    <Show when={props.editing}>
      <form aria-label="Contact" onSubmit={Events.prevent(props.onSend)}>
        <div class="field">
          <label>
            Name
            <input
              type="text"
              aria-invalid={props.hasNameProblem}
              onInput={(event) => props.onName(event.currentTarget.value)}
            />
          </label>
          <Show when={props.hasNameProblem}>
            <p role="alert">{props.nameProblem}</p>
          </Show>
        </div>
        <div class="field">
          <label>
            Email
            <input
              type="text"
              aria-invalid={props.hasEmailProblem}
              onInput={(event) => props.onEmail(event.currentTarget.value)}
            />
          </label>
          <Show when={props.hasEmailProblem}>
            <p role="alert">{props.emailProblem}</p>
          </Show>
        </div>
        <div class="field">
          <label>
            Topic
            <select
              aria-invalid={props.hasTopicProblem}
              onChange={(event) => props.onTopic(event.currentTarget.value)}
              onInput={(event) => props.onTopic(event.currentTarget.value)}
            >
              <option value="">Choose a topic</option>
              <option value="General question">General question</option>
              <option value="Billing">Billing</option>
              <option value="Technical support">Technical support</option>
            </select>
          </label>
          <Show when={props.hasTopicProblem}>
            <p role="alert">{props.topicProblem}</p>
          </Show>
        </div>
        <div class="field">
          <label>
            Message
            <textarea
              aria-invalid={props.hasMessageProblem}
              onInput={(event) => props.onMessage(event.currentTarget.value)}
            />
          </label>
          <Show when={props.hasMessageProblem}>
            <p role="alert">{props.messageProblem}</p>
          </Show>
        </div>
        <button type="submit" disabled={props.sending}>
          {props.label}
        </button>
      </form>
    </Show>
    <Show when={props.sent}>
      <section class="thanks">
        <h2>Thank you</h2>
        <p>{props.thanks}</p>
        <button type="button" onClick={props.onAnother}>
          Send another message
        </button>
      </section>
    </Show>
  </main>
))

export const ContactPage = ContactStore.with(ContactPanel, [sendAfterClick])
