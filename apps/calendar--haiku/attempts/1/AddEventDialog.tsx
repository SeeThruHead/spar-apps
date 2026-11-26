import { Effect, Schema } from "effect"
import { Events, Form, Handle, Props, compose, withEffect, withKey, withProps } from "spar"
import { SubmitButton, TextField } from "@spar/ui"
import { CalendarStore } from "./CalendarStore.ts"

const Draft = Schema.Struct({
  title: Schema.String.check(
    Schema.makeFilter((text) => text.trim().length > 0 || "Title is required"),
  ),
  time: Schema.String.check(
    Schema.makeFilter(
      (text) => /^([01]\d|2[0-3]):[0-5]\d$/.test(text) || "Time must be HH:MM",
    ),
  ),
})

const dialogFields = {
  date: Props.Reactive(Schema.String),
  heading: Props.Reactive(Schema.String),
  onClose: Props.Action,
}

type DialogProps = Schema.Struct<typeof dialogFields>["Type"]

const withForm = Effect.fnUntraced(function* (props: DialogProps) {
  const store = yield* CalendarStore
  const dialog = yield* Handle.make
  const form = yield* Form.make(Draft, { title: "", time: "" })

  return {
    dialog,
    titleField: form.field("title"),
    timeField: form.field("time"),
    busy: form.submitting,
    onSubmit: form.submitThen(
      ({ title, time }) =>
        Effect.flatMap(props.date.get, (date) =>
          Effect.asVoid(store.tasks.add({ date, time, title: title.trim() })),
        ),
      props.onClose,
    ),
  }
})

export const AddEventDialog = compose(
  withProps(dialogFields),
  withForm,
  withKey("Escape", (props) => props.onClose),
  withEffect((props: { readonly dialog: Handle.Handle }) => Handle.focus(props.dialog)),
)((props) => (
  <section role="dialog" aria-label="Add event" class="dialog" ref={props.dialog} tabIndex={-1}>
    <p>{props.heading}</p>
    <form onSubmit={Events.prevent(props.onSubmit)}>
      <TextField
        id="event-title"
        label="Title"
        hint="What the event is called"
        type="text"
        field={props.titleField}
      />
      <TextField
        id="event-time"
        label="Time"
        hint="24-hour time, such as 09:05"
        type="text"
        field={props.timeField}
      />
      <SubmitButton label="Save" busy={props.busy} />
    </form>
    <button type="button" onClick={props.onClose}>
      Cancel
    </button>
  </section>
))
