import { Effect, Schema, pipe } from "effect"
import { Props, Reactive, UiState, View } from "spar"
import { dateOf, monthName, timeOk } from "./calendar.ts"
import { EventStore } from "./EventStore.ts"
import { AddEventView, FieldAlertView } from "./AddEventView.tsx"

const Draft = Schema.Struct({
  title: Schema.String,
  time: Schema.String,
  tried: Schema.Boolean,
})

type Draft = typeof Draft.Type

export const AddEventForm = View.taking(
  {
    day: Props.Reactive(Schema.Int),
    year: Schema.Int,
    month: Schema.Int,
  },
  Effect.fnUntraced(function* ({ day, year, month }) {
    const store = yield* EventStore
    const draft = yield* UiState.make("draft", Draft, { title: "", time: "", tried: false })

    const titleAlert = yield* pipe(
      Reactive.map(draft, (now) => now.tried && now.title.trim() === ""),
      Reactive.when(FieldAlertView, { message: "Title is required" }),
    )

    const timeAlert = yield* pipe(
      Reactive.map(draft, (now) => now.tried && !timeOk(now.time)),
      Reactive.when(FieldAlertView, { message: "Time must be HH:MM" }),
    )

    const save = Effect.gen(function* () {
      const now = yield* draft.get
      const current = yield* day.get
      const titleMissing = now.title.trim() === ""
      const timeWrong = !timeOk(now.time)

      yield* UiState.set(draft, { ...now, tried: true })

      if (titleMissing || timeWrong) return

      yield* store.commands.saveRequested({
        date: dateOf(year, month, current),
        time: now.time,
        title: now.title.trim(),
      })
    })

    return {
      caption: Reactive.map(day, (now) => `On ${now} ${monthName(month)} ${year}`),
      title: Reactive.map(draft, (now) => now.title),
      time: Reactive.map(draft, (now) => now.time),
      onTitle: (text: string) =>
        UiState.update(draft, (now): Draft => ({ ...now, title: text })),
      onTime: (text: string) => UiState.update(draft, (now): Draft => ({ ...now, time: text })),
      titleAlert,
      timeAlert,
      saving: store.select.saving,
      onSave: save,
      onCancel: store.commands.dismissed(),
    }
  }),
)(AddEventView)
