import { Effect, Schema } from "effect"
import { SubmitButton, TextField } from "@spar/ui"
import { Events, Form, Props, compose, withProps } from "spar"
import { dateOf, timePattern } from "./calendar.ts"
import { MonthEvents } from "./MonthEvents.ts"
import { CalendarServer } from "./server/CalendarServer.ts"

const AddFields = {
  year: Schema.Int,
  month: Schema.Int,
  day: Props.Reactive(Schema.Int),
  label: Props.Reactive(Schema.String),
  onClose: Props.Action,
}

type AddProps = Schema.Struct<typeof AddFields>["Type"]

const Draft = Schema.Struct({
  title: Schema.String.check(
    Schema.makeFilter((text) => text.trim().length > 0 || "Title is required"),
  ),
  time: Schema.String.check(
    Schema.makeFilter((text) => timePattern.test(text) || "Time must be HH:MM"),
  ),
})

const withAdding = Effect.fnUntraced(function* (props: AddProps) {
  const server = yield* CalendarServer
  const monthEvents = yield* MonthEvents
  const form = yield* Form.make(Draft, { title: "", time: "" })

  const save = (values: { readonly title: string; readonly time: string }) =>
    Effect.gen(function* () {
      const day = yield* props.day.get
      const event = yield* server.addEvent(
        dateOf(props.year, props.month, day),
        values.time,
        values.title.trim(),
      )
      yield* Effect.provideService(
        MonthEvents.patch({ year: props.year, month: props.month }, (all) => [...all, event]),
        MonthEvents,
        monthEvents,
      )
    })

  return {
    title: form.field("title"),
    time: form.field("time"),
    busy: form.submitting,
    onSubmit: form.submitThen(save, props.onClose),
  }
})

export const AddEventForm = compose(
  withProps(AddFields),
  withAdding,
)((props) => (
  <div>
    <p>{props.label}</p>
    <form onSubmit={Events.prevent(props.onSubmit)}>
      <TextField
        id="add-event-title"
        label="Title"
        hint="Shown in the day's list"
        type="text"
        field={props.title}
      />
      <TextField
        id="add-event-time"
        label="Time"
        hint="24-hour clock, for example 07:05"
        type="text"
        field={props.time}
      />
      <p>
        <button type="button" onClick={props.onClose}>
          Cancel
        </button>{" "}
        <SubmitButton label="Save" busy={props.busy} />
      </p>
    </form>
  </div>
))
