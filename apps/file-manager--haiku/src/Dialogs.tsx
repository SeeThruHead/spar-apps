import { Effect, Schema } from "effect"
import { Events, Form, Handle, Props, compose, withEffect, withHandlers, withKey, withProps } from "spar"
import { SubmitButton, TextField } from "@spar/ui"
import { nameProblem } from "./files.ts"

const focusName = (): void => {
  document.getElementById("files-name")?.focus()
}

// The dialog takes its save as an Effect (the store command it runs), not as a
// Props.Callback, because a form's valid submit must be an Effect.
export const nameDialog = (commit: (name: string) => Effect.Effect<void>) =>
  compose(
    withProps({
      title: Schema.String,
      submitLabel: Schema.String,
      initial: Props.Reactive(Schema.String),
      taken: Props.Reactive(Schema.Array(Schema.String)),
      onClose: Props.Action,
      returnTo: Props.Handle,
    }),
    withKey("Escape", (props) => props.onClose),
    withEffect((props) =>
      Effect.andThen(
        Effect.sync(focusName),
        Effect.ensuring(Effect.never, Effect.ignore(Handle.focus(props.returnTo))),
      ),
    ),
    (props) =>
      Effect.gen(function* () {
        const initial = yield* props.initial.get
        const taken = yield* props.taken.get
        const form = yield* Form.make(
          Schema.Struct({ name: Schema.String.check(Schema.makeFilter(nameProblem(taken))) }),
          { name: initial },
        )
        return {
          field: form.field("name"),
          busy: form.submitting,
          onSubmit: form.submitThen(({ name }) => commit(name.trim()), props.onClose),
        }
      }),
  )((props) => (
    <section class="dialog" role="dialog" aria-label={props.title}>
      <form onSubmit={Events.prevent(props.onSubmit)}>
        <TextField id="files-name" label="Name" hint="Type a name" type="text" field={props.field} />
        <SubmitButton label={props.submitLabel} busy={props.busy} />
        <button type="button" class="spar-button spar-quiet" onClick={props.onClose}>
          Cancel
        </button>
      </form>
    </section>
  ))

export const ConfirmDialog = compose(
  withProps({
    title: Schema.String,
    text: Props.Reactive(Schema.String),
    confirmLabel: Schema.String,
    onConfirm: Props.Action,
    onClose: Props.Action,
    returnTo: Props.Handle,
  }),
  withHandlers((props) => ({
    confirm: () => [props.onClose, props.onConfirm],
  })),
  withKey("Escape", (props) => props.onClose),
  withEffect((props) => Effect.ensuring(Effect.never, Effect.ignore(Handle.focus(props.returnTo)))),
)((props) => (
  <section class="dialog" role="dialog" aria-label={props.title}>
    <p>{props.text}</p>
    <button type="button" class="spar-button" onClick={props.confirm}>
      {props.confirmLabel}
    </button>
    <button type="button" class="spar-button spar-quiet" onClick={props.onClose}>
      Cancel
    </button>
  </section>
))
