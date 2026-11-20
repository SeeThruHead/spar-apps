import { Effect, Schema, Stream } from "effect"
import { Events, Form, Handle, Props, Reactive, Show, compose, withEffect, withProps } from "spar"
import { TextField } from "@spar/ui"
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

const withAdd = () =>
  Effect.gen(function* () {
    const store = yield* Effect.service(CalendarStore)
    const form = yield* Form.make(Draft, { title: "", time: "" })
    const dialog = yield* Handle.make
    const button = yield* Handle.make

    return {
      open: store.select.dialogOpen,
      saving: store.select.saving,
      day: store.select.dayLabel,
      title: form.field("title"),
      time: form.field("time"),
      dialog,
      button,
      onOpen: Effect.gen(function* () {
        yield* form.reset
        yield* store.commands.dialogOpened()
        yield* Handle.focus(dialog)
      }),
      onClose: store.commands.dialogClosed(),
      onKey: (event: KeyboardEvent) =>
        event.key === "Escape" ? store.commands.dialogClosed() : Effect.void,
      onSubmit: form.submit(({ title, time }) =>
        store.commands.saveRequested({ time, title: title.trim() }),
      ),
    }
  })

export const AddEvent = compose(
  withProps({ loading: Props.Reactive(Schema.Boolean) }),
  withAdd,
  withEffect(
    (props: { readonly open: Reactive.Reactive<boolean>; readonly button: Handle.Handle }) =>
      Stream.runForEach(props.open.changes.pipe(Stream.drop(1)), (shown) =>
        shown ? Effect.void : Handle.focus(props.button),
      ),
  ),
)((props) => (
  <div class="add">
    <button type="button" ref={props.button} disabled={props.loading} onClick={props.onOpen}>
      Add event
    </button>
    <Show when={props.open}>
      <section
        role="dialog"
        aria-label="Add event"
        tabIndex={-1}
        ref={props.dialog}
        onKeydown={props.onKey}
      >
        <p>On {props.day}</p>
        <form onSubmit={Events.prevent(props.onSubmit)}>
          <TextField
            id="event-title"
            label="Title"
            hint="The name of the event"
            type="text"
            field={props.title}
          />
          <TextField
            id="event-time"
            label="Time"
            hint="24-hour clock, for example 07:05"
            type="text"
            field={props.time}
          />
          <button type="submit" disabled={props.saving}>
            Save
          </button>
          <button type="button" onClick={props.onClose}>
            Cancel
          </button>
        </form>
      </section>
    </Show>
  </div>
))
