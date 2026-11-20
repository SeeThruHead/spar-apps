import { Schema } from "effect"
import { Events, Form, Props, View } from "spar"
import { Select, TextField } from "@spar/ui"

export const ContactFormView = View.make(
  "ContactFormView",
  {
    name: Form.Field(Schema.String),
    email: Form.Field(Schema.String),
    topic: Form.Field(Schema.String),
    message: Form.Field(Schema.String),
    busy: Props.Reactive(Schema.Boolean),
    label: Props.Reactive(Schema.String),
    onSubmit: Props.Action,
  },
  (props) => (
    <form aria-label="Contact" onSubmit={Events.prevent(props.onSubmit)}>
      <TextField id="contact-name" label="Name" hint="" type="text" field={props.name} />
      <TextField id="contact-email" label="Email" hint="" type="text" field={props.email} />
      <Select
        id="contact-topic"
        label="Topic"
        field={props.topic}
        options={[
          { value: "Choose a topic", label: "Choose a topic" },
          { value: "General question", label: "General question" },
          { value: "Billing", label: "Billing" },
          { value: "Technical support", label: "Technical support" },
        ]}
      />
      <TextField id="contact-message" label="Message" hint="" type="text" field={props.message} />
      <button type="submit" disabled={props.busy}>
        {props.label}
      </button>
    </form>
  ),
)
