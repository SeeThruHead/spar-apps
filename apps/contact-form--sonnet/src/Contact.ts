import { Effect, Schema, pipe } from "effect"
import { Form, Reactive, View } from "spar"
import type { Outgoing } from "./api.ts"
import { ContactStore } from "./ContactStore.ts"
import { ContactFormView, PageView, ThanksView } from "./ContactView.tsx"
import { Server } from "./server/Server.ts"

const Draft = Schema.Struct({
  name: Schema.String.check(
    Schema.makeFilter((value) => value.trim().length > 0 || "Name is required"),
  ),
  email: Schema.String.check(
    Schema.makeFilter((value) => value.includes("@") || "Email must contain @"),
  ),
  topic: Schema.String.check(Schema.makeFilter((value) => value !== "" || "Choose a topic")),
  message: Schema.String.check(
    Schema.makeFilter(
      (value) => value.trim().length >= 10 || "Message must be at least 10 characters",
    ),
  ),
})

const ContactForm = View.connect(
  Effect.fnUntraced(function* () {
    const server = yield* Server
    const store = yield* ContactStore
    const form = yield* Form.make(Draft, { name: "", email: "", topic: "", message: "" })

    const send = (values: Outgoing) =>
      server.sendMessage(values).pipe(
        Effect.mapError(
          (rejected) =>
            new Form.Rejected({ message: "The message was rejected", fields: rejected.fields }),
        ),
        Effect.flatMap((receipt) => store.commands.sent(receipt.reference)),
      )

    return {
      name: form.field("name"),
      email: form.field("email"),
      topic: form.field("topic"),
      message: form.field("message"),
      label: Reactive.map(form.submitting, (busy) => (busy ? "Sending" : "Send")),
      busy: form.submitting,
      onSubmit: form.submitThen(send, form.reset),
    }
  }),
)(ContactFormView)

const Thanks = View.connect(
  Effect.fnUntraced(function* () {
    const store = yield* ContactStore

    return {
      text: Reactive.map(store.select.reference, (reference) => `Your reference number is ${reference}.`),
      onAnother: store.commands.another(),
    }
  }),
)(ThanksView)

export const Page = View.connect(
  Effect.fnUntraced(function* () {
    const store = yield* ContactStore

    return {
      form: yield* pipe(store.select.waiting, Reactive.when(ContactForm, {})),
      thanks: yield* pipe(store.select.done, Reactive.when(Thanks, {})),
    }
  }),
)(PageView)
