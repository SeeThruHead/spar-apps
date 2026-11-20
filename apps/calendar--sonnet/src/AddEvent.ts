import { Effect, Schema } from "effect"
import { Form, Props, Reactive, View } from "spar"
import { AddedStore } from "./AddedStore.ts"
import { AddEventFormView } from "./CalendarView.tsx"
import { dateName, isoDate, validTime } from "./calendar.ts"
import { Server } from "./server/Server.ts"

const Draft = Schema.Struct({
  title: Schema.String.check(
    Schema.makeFilter((title) => title.trim().length > 0 || "Title is required"),
  ),
  time: Schema.String.check(Schema.makeFilter((time) => validTime(time) || "Time must be HH:MM")),
})

export const AddEventForm = View.taking(
  {
    year: Schema.Int,
    month: Schema.Int,
    day: Props.Reactive(Schema.Int),
    onCancel: Props.Action,
    onDone: Props.Action,
  },
  Effect.fnUntraced(function* (props) {
    const server = yield* Effect.service(Server)
    const store = yield* AddedStore
    const form = yield* Form.make(Draft, { title: "", time: "" })

    return {
      dateText: Reactive.map(props.day, (day) => `On ${dateName(props.year, props.month, day)}`),
      title: form.field("title"),
      time: form.field("time"),
      busy: form.submitting,
      onCancel: props.onCancel,
      onSubmit: form.submitThen(
        ({ title, time }) =>
          Effect.gen(function* () {
            const day = yield* props.day.get
            const event = yield* server.addEvent(
              isoDate(props.year, props.month, day),
              time,
              title.trim(),
            )

            yield* store.commands.added(event)
          }),
        props.onDone,
      ),
    }
  }),
)(AddEventFormView)
