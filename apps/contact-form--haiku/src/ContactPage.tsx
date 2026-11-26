import { Effect, Schema } from "effect"
import { Events, Reactive, Show, UiState, compose, withEffectProps } from "spar"
import { ContactStore } from "./ContactStore.ts"
import { NoTopic, Problems, checkPage, hasProblem, noProblems } from "./rules.ts"
import { ContactServer } from "./server/ContactServer.ts"

const withForm = withEffectProps(
  Effect.fnUntraced(function* () {
    const store = yield* ContactStore
    const server = yield* ContactServer
    const name = yield* UiState.make("name", Schema.String, "")
    const email = yield* UiState.make("email", Schema.String, "")
    const topic = yield* UiState.make("topic", Schema.String, NoTopic)
    const message = yield* UiState.make("message", Schema.String, "")
    const problems = yield* UiState.make("problems", Problems, noProblems)
    const sending = yield* UiState.make("sending", Schema.Boolean, false)
    const reference = yield* UiState.make("reference", Schema.String, "")

    const send = Effect.gen(function* () {
      yield* UiState.set(problems, noProblems)
      const entry = {
        name: yield* name.get,
        email: yield* email.get,
        topic: yield* topic.get,
        message: yield* message.get,
      }
      const found = checkPage(entry)
      if (hasProblem(found)) {
        yield* UiState.set(problems, found)
        return
      }
      yield* UiState.set(sending, true)
      const reply = yield* server.sendMessage(entry)
      if (reply._tag === "Rejected") {
        yield* UiState.set(problems, reply.problems)
        yield* UiState.set(sending, false)
        return
      }
      yield* store.commands.delivered()
      const count = yield* store.select.sent.get
      yield* UiState.set(sending, false)
      yield* UiState.set(reference, `REF-${1000 + count}`)
    })

    return {
      name,
      email,
      topic,
      message,
      problems,
      sending,
      reference,
      onName: (typed: string) => UiState.set(name, typed),
      onEmail: (typed: string) => UiState.set(email, typed),
      onTopic: (typed: string) => UiState.set(topic, typed),
      onMessage: (typed: string) => UiState.set(message, typed),
      onSend: send,
      onAgain: [
        UiState.set(name, ""),
        UiState.set(email, ""),
        UiState.set(topic, NoTopic),
        UiState.set(message, ""),
        UiState.set(problems, noProblems),
        UiState.set(reference, ""),
      ],
    }
  }),
)

export const ContactPage = compose(withForm)((props) => (
  <main>
    <h1>Contact us</h1>
    <Show when={Reactive.map(props.reference, (now) => now === "")}>
      <form aria-label="Contact" onSubmit={Events.prevent(props.onSend)}>
        <div class="field">
          <label>
            Name{" "}
            <input
              type="text"
              value={props.name}
              aria-invalid={Reactive.map(props.problems, (now) => now.name !== "")}
              onInput={(event) => props.onName(event.currentTarget.value)}
            />
          </label>
          <Show when={Reactive.map(props.problems, (now) => now.name !== "")}>
            <p role="alert" class="problem">
              {Reactive.map(props.problems, (now) => now.name)}
            </p>
          </Show>
        </div>
        <div class="field">
          <label>
            Email{" "}
            <input
              type="text"
              value={props.email}
              aria-invalid={Reactive.map(props.problems, (now) => now.email !== "")}
              onInput={(event) => props.onEmail(event.currentTarget.value)}
            />
          </label>
          <Show when={Reactive.map(props.problems, (now) => now.email !== "")}>
            <p role="alert" class="problem">
              {Reactive.map(props.problems, (now) => now.email)}
            </p>
          </Show>
        </div>
        <div class="field">
          <label>
            Topic{" "}
            <select
              value={props.topic}
              aria-invalid={Reactive.map(props.problems, (now) => now.topic !== "")}
              onChange={(event) => props.onTopic(event.currentTarget.value)}
            >
              <option value="Choose a topic">Choose a topic</option>
              <option value="General question">General question</option>
              <option value="Billing">Billing</option>
              <option value="Technical support">Technical support</option>
            </select>
          </label>
          <Show when={Reactive.map(props.problems, (now) => now.topic !== "")}>
            <p role="alert" class="problem">
              {Reactive.map(props.problems, (now) => now.topic)}
            </p>
          </Show>
        </div>
        <div class="field">
          <label>
            Message{" "}
            <textarea
              value={props.message}
              aria-invalid={Reactive.map(props.problems, (now) => now.message !== "")}
              onInput={(event) => props.onMessage(event.currentTarget.value)}
            />
          </label>
          <Show when={Reactive.map(props.problems, (now) => now.message !== "")}>
            <p role="alert" class="problem">
              {Reactive.map(props.problems, (now) => now.message)}
            </p>
          </Show>
        </div>
        <p>
          <button type="submit" disabled={props.sending}>
            {Reactive.map(props.sending, (now) => (now ? "Sending" : "Send"))}
          </button>
        </p>
      </form>
    </Show>
    <Show when={Reactive.map(props.reference, (now) => now !== "")}>
      <section>
        <h2>Thank you</h2>
        <p>{Reactive.map(props.reference, (now) => `Your reference number is ${now}.`)}</p>
        <button type="button" onClick={props.onAgain}>
          Send another message
        </button>
      </section>
    </Show>
  </main>
))
