import { Effect, Option, Schema, Stream } from "effect"
import { TextField } from "@spar/ui"
import { Events, Form, Handle, Props, Reactive, compose, withEffect, withHandlers, withProps } from "spar"
import { AddedStore } from "./data.ts"
import { timeOk } from "./dates.ts"
import { CalendarServer } from "./server/Server.ts"

const Draft = Schema.Struct({
  title: Schema.String.check(
    Schema.makeFilter((text) => text.trim().length > 0 || "Title is required"),
  ),
  time: Schema.String.check(Schema.makeFilter((text) => timeOk(text) || "Time must be HH:MM")),
})

type Draft = typeof Draft.Type

const currentOf = (value: Reactive.Reactive<string>) =>
  Effect.map(
    Stream.runHead(value.changes),
    Option.getOrElse(() => ""),
  )

const withForm = Effect.fnUntraced(function* (props: { readonly date: Reactive.Reactive<string> }) {
  const server = yield* CalendarServer
  const store = yield* AddedStore
  const frame = yield* Handle.make
  const form = yield* Form.make(Draft, { title: "", time: "" })

  const save = (values: Draft) =>
    Effect.gen(function* () {
      const date = yield* currentOf(props.date)
      const event = yield* server.addEvent(date, values.time, values.title.trim())

      yield* store.commands.added(event)
    })

  return {
    frame,
    form,
    save,
    titleField: form.field("title"),
    timeField: form.field("time"),
    busy: form.submitting,
  }
})

export const AddDialog = compose(
  withProps({
    date: Props.Reactive(Schema.String),
    label: Props.Reactive(Schema.String),
    onClose: Props.Action,
  }),
  withForm,
  withHandlers((props) => ({
    heading: Reactive.map(props.label, (label) => `On ${label}`),
    onSubmit: props.form.submitThen(props.save, props.onClose),
    onKey: (event: KeyboardEvent) => (event.key === "Escape" ? props.onClose : []),
  })),
  withEffect((props: { readonly frame: Handle.Handle }) =>
    Effect.andThen(Effect.sleep("20 millis"), Handle.focus(props.frame)),
  ),
)((props) => (
  <div
    role="dialog"
    aria-modal="true"
    aria-label="Add event"
    class="dialog"
    tabIndex={-1}
    ref={props.frame}
    onKeydown={props.onKey}
  >
    <p>{props.heading}</p>
    <form onSubmit={Events.prevent(props.onSubmit)}>
      <TextField id="event-title" label="Title" hint="" type="text" field={props.titleField} />
      <TextField id="event-time" label="Time" hint="" type="text" field={props.timeField} />
      <button type="submit" disabled={props.busy}>
        Save
      </button>
      <button type="button" onClick={props.onClose}>
        Cancel
      </button>
    </form>
  </div>
))
