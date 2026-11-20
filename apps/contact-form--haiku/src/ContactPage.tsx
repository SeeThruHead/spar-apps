import { Effect, Schema } from "effect"
import { Events, Form, Reactive, Show, compose, withStore } from "spar"
import { Select, TextField } from "@spar/ui"
import { ContactStore } from "./ContactStore.ts"
import { ContactServer, type Answer, type Message } from "./server/ContactServer.ts"

const Draft = Schema.Struct({
  name: Schema.String.check(
    Schema.makeFilter((name) => name.trim().length > 0 || "Name is required"),
  ),
  email: Schema.String.check(
    Schema.makeFilter((email) => email.includes("@") || "Email must contain @"),
  ),
  topic: Schema.String.check(Schema.makeFilter((topic) => topic !== "" || "Choose a topic")),
  message: Schema.String.check(
    Schema.makeFilter(
      (message) => message.trim().length >= 10 || "Message must be at least 10 characters",
    ),
  ),
})

type Values = typeof Draft.Type

const send =
  (
    sendMessage: (message: Message) => Effect.Effect<Answer>,
    onSent: (reference: string) => Effect.Effect<void>,
  ) =>
  (values: Values) =>
    Effect.gen(function* () {
      const message: Message = values
      const answer = yield* sendMessage(message)

      if (answer.accepted) {
        yield* onSent(answer.reference)
      } else {
        yield* Effect.fail(
          new Form.Rejected({
            message: "The message was not sent.",
            fields: answer.problems,
          }),
        )
      }
    })

const withForm = (props: {
  readonly onSent: (reference: string) => Effect.Effect<void>
  readonly onAgain: Effect.Effect<void>
}) =>
  Effect.gen(function* () {
    const server = yield* ContactServer
    const form = yield* Form.make(Draft, { name: "", email: "", topic: "", message: "" })
    return {
      name: form.field("name"),
      email: form.field("email"),
      topic: form.field("topic"),
      message: form.field("message"),
      sending: form.submitting,
      onSubmit: form.submit(send(server.sendMessage, props.onSent)),
      onAgain: Effect.gen(function* () {
        yield* props.onAgain
        yield* form.reset
      }),
    }
  })

export const ContactPage = compose(
  withStore(ContactStore, (store) => ({
    sent: store.select.isSent,
    reference: store.select.reference,
    onSent: store.commands.sent,
    onAgain: store.commands.again(),
  })),
  withForm,
)((props) => (
  <main>
    <h1>Contact us</h1>
    <Show when={props.sent}>
      <section>
        <h2>Thank you</h2>
        <p>Your reference number is {Reactive.map(props.reference, (found) => found ?? "")}.</p>
        <button type="button" onClick={props.onAgain}>
          Send another message
        </button>
      </section>
    </Show>
    <Show when={Reactive.map(props.sent, (sent) => !sent)}>
      <form aria-label="Contact" onSubmit={Events.prevent(props.onSubmit)}>
        <TextField id="contact-name" label="Name" hint="" type="text" field={props.name} />
        <TextField id="contact-email" label="Email" hint="" type="text" field={props.email} />
        <Select
          id="contact-topic"
          label="Topic"
          field={props.topic}
          options={[
            { value: "", label: "Choose a topic" },
            { value: "General question", label: "General question" },
            { value: "Billing", label: "Billing" },
            { value: "Technical support", label: "Technical support" },
          ]}
        />
        <TextField id="contact-message" label="Message" hint="" type="text" field={props.message} />
        <button type="submit" disabled={props.sending}>
          {Reactive.map(props.sending, (sending) => (sending ? "Sending" : "Send"))}
        </button>
      </form>
    </Show>
  </main>
))
