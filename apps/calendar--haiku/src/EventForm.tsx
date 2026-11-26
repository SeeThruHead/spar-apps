import { Effect, Schema } from "effect"
import { TextField } from "@spar/ui"
import { Events, Form, Props, Reactive, compose, withEffectProps, withProps } from "spar"
import { labelOfDate } from "./calendar.ts"
import { MonthEvents } from "./MonthEvents.ts"
import { CalendarServer } from "./server/CalendarServer.ts"

const timePattern = /^([01]\d|2[0-3]):[0-5]\d$/

const Draft = Schema.Struct({
  title: Schema.String.check(
    Schema.makeFilter((text) => text.trim().length > 0 || "Title is required"),
  ),
  time: Schema.String.check(
    Schema.makeFilter((text) => timePattern.test(text) || "Time must be HH:MM"),
  ),
})

export const EventForm = compose(
  withProps({
    date: Props.Reactive(Schema.String),
    monthKey: Schema.String,
    onClose: Props.Action,
  }),
  withEffectProps(
    Effect.fnUntraced(function* (props) {
      const form = yield* Form.make(Draft, { title: "", time: "" })
      const context = yield* Effect.context<CalendarServer | MonthEvents>()

      const save = (values: { readonly title: string; readonly time: string }) =>
        Effect.provide(
          Effect.gen(function* () {
            const server = yield* CalendarServer
            const date = yield* props.date.get
            const entry = yield* server.addEvent(date, values.time, values.title.trim())
            yield* MonthEvents.patch(props.monthKey, (list) => [...list, entry])
          }),
          context,
        )

      return {
        titleField: form.field("title"),
        timeField: form.field("time"),
        busy: form.submitting,
        onSubmit: form.submitThen(save, props.onClose),
      }
    }),
  ),
)((props) => (
  <form onSubmit={Events.prevent(props.onSubmit)}>
    <p>{Reactive.map(props.date, (date) => `On ${labelOfDate(date)}`)}</p>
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
      hint="24-hour time, for example 09:30"
      type="text"
      field={props.timeField}
    />
    <button type="submit" disabled={props.busy}>
      Save
    </button>
    <button type="button" onClick={props.onClose}>
      Cancel
    </button>
  </form>
))
