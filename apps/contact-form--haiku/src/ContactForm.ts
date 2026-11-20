import { Effect, Schema, pipe } from "effect"
import { Form, Reactive, View } from "spar"
import { ContactFormView } from "./ContactFormView.tsx"
import { ContactStore } from "./ContactStore.ts"
import { ContactServer } from "./server/ContactServer.ts"
import type { Rejected } from "./api.ts"

const Draft = Schema.Struct({
  name: Schema.String.check(
    Schema.makeFilter((text) => text.trim().length > 0 || "Name is required"),
  ),
  email: Schema.String.check(
    Schema.makeFilter((text) => text.includes("@") || "Email must contain @"),
  ),
  topic: Schema.String.check(
    Schema.makeFilter((topic) => topic !== "Choose a topic" || "Choose a topic"),
  ),
  message: Schema.String.check(
    Schema.makeFilter(
      (text) => text.trim().length >= 10 || "Message must be at least 10 characters",
    ),
  ),
})

const toRejected = (rejected: Rejected) =>
  new Form.Rejected({
    message: "The message was not sent.",
    fields: Object.fromEntries(
      rejected.problems.map((problem) => [problem.field, problem.message]),
    ),
  })

export const ContactForm = View.connect(
  Effect.fnUntraced(function* () {
    const store = yield* ContactStore
    const server = yield* ContactServer
    const form = yield* Form.make(Draft, {
      name: "",
      email: "",
      topic: "Choose a topic",
      message: "",
    })

    const send = (values: typeof Draft.Type) =>
      pipe(
        server.send(values),
        Effect.mapError(toRejected),
        Effect.flatMap((sent) => store.commands.sent(sent.reference)),
      )

    return {
      name: form.field("name"),
      email: form.field("email"),
      topic: form.field("topic"),
      message: form.field("message"),
      busy: form.submitting,
      label: Reactive.map(form.submitting, (busy) => (busy ? "Sending" : "Send")),
      onSubmit: form.submit(send),
    }
  }),
)(ContactFormView)
