import { Schema } from "effect"
import { Events, Form, Props, View } from "spar"
import { Select, TextField } from "@spar/ui"

const topics = [
  { value: "", label: "Choose a topic" },
  { value: "General question", label: "General question" },
  { value: "Billing", label: "Billing" },
  { value: "Technical support", label: "Technical support" },
]

export const ContactFormView = View.make(
  "ContactFormView",
  {
    name: Form.Field(Schema.String),
    email: Form.Field(Schema.String),
    topic: Form.Field(Schema.String),
    message: Form.Field(Schema.String),
    label: Props.Reactive(Schema.String),
    busy: Props.Reactive(Schema.Boolean),
    onSubmit: Props.Action,
  },
  (props) => (
    <form aria-label="Contact" onSubmit={Events.prevent(props.onSubmit)}>
      <TextField id="contact-name" label="Name" hint="" type="text" field={props.name} />
      <TextField id="contact-email" label="Email" hint="" type="text" field={props.email} />
      <Select id="contact-topic" label="Topic" options={topics} field={props.topic} />
      <TextField id="contact-message" label="Message" hint="" type="text" field={props.message} />
      <button type="submit" disabled={props.busy}>
        {props.label}
      </button>
    </form>
  ),
)

export const ThanksView = View.make(
  "ThanksView",
  {
    text: Props.Reactive(Schema.String),
    onAnother: Props.Action,
  },
  (props) => (
    <section>
      <h2>Thank you</h2>
      <p>{props.text}</p>
      <button type="button" onClick={props.onAnother}>
        Send another message
      </button>
    </section>
  ),
)

export const PageView = View.make(
  "PageView",
  {
    form: Props.Element,
    thanks: Props.Element,
  },
  (props) => (
    <main>
      <h1>Contact us</h1>
      {props.form}
      {props.thanks}
    </main>
  ),
)
