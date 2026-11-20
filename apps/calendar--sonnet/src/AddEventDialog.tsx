import { Effect, Schema } from "effect"
import {
  Handle,
  Props,
  Reactive,
  Show,
  UiState,
  compose,
  withEffect,
  withHandlers,
  withKey,
  withProps,
  withStore,
  withUiState,
} from "spar"
import { CalendarStore } from "./CalendarStore.ts"
import { dayLabel, isTime } from "./domain.ts"
import type { CalEvent } from "./domain.ts"

const withTitleHandle = () => Effect.map(Handle.make, (titleHandle) => ({ titleHandle }))

const focusTitle = (props: { readonly titleHandle: Handle.Handle }) =>
  Effect.delay(Handle.focus(props.titleHandle), "30 millis")

export const AddEventDialog = compose(
  withProps({ date: Props.Reactive(Schema.String) }),
  withUiState("title", Schema.String, ""),
  withUiState("time", Schema.String, ""),
  withUiState("titleError", Schema.Boolean, false),
  withUiState("timeError", Schema.Boolean, false),
  withTitleHandle,
  withStore(CalendarStore, (store) => ({
    adding: store.select.adding,
    onClose: store.commands.dialogClosed(),
    onAdd: (event: CalEvent) => store.commands.addRequested(event),
  })),
  withHandlers((props) => ({
    onText: Reactive.map(props.date, (date) => `On ${dayLabel(date)}`),
    onTitle: (typed: string) => UiState.set(props.title, typed),
    onTime: (typed: string) => UiState.set(props.time, typed),
    onSave: Effect.gen(function* () {
      const title = (yield* props.title.get).trim()
      const time = yield* props.time.get
      const date = yield* props.date.get
      const titleOk = title !== ""
      const timeOk = isTime(time)

      yield* UiState.set(props.titleError, !titleOk)
      yield* UiState.set(props.timeError, !timeOk)
      if (titleOk && timeOk) yield* props.onAdd({ date, time, title })
    }),
  })),
  withKey("Escape", (props) => props.onClose),
  withEffect(focusTitle),
)((props) => (
  <div role="dialog" aria-label="Add event" class="dialog">
    <p>{props.onText}</p>
    <label>
      Title
      <input
        type="text"
        ref={props.titleHandle}
        value={props.title}
        onInput={(event) => props.onTitle(event.currentTarget.value)}
      />
    </label>
    <Show when={props.titleError}>
      <p role="alert">Title is required</p>
    </Show>
    <label>
      Time
      <input
        type="text"
        value={props.time}
        onInput={(event) => props.onTime(event.currentTarget.value)}
      />
    </label>
    <Show when={props.timeError}>
      <p role="alert">Time must be HH:MM</p>
    </Show>
    <button type="button" disabled={props.adding} onClick={props.onSave}>
      Save
    </button>
    <button type="button" onClick={props.onClose}>
      Cancel
    </button>
  </div>
))
