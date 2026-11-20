import { Effect, Schema } from "effect"
import {
  Events,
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
} from "spar"
import { Kind, initialName, nameProblem, segmentsOf, takenNames } from "./domain.ts"
import { FilesStore } from "./FilesStore.ts"
import { focusSoon } from "./focus.ts"
import { navigation } from "./routes.ts"

const titles = {
  newFolder: "New folder",
  renameFolder: "Rename folder",
  renameFile: "Rename file",
} as const

const confirms = {
  newFolder: "Create",
  renameFolder: "Save",
  renameFile: "Save",
} as const

// An action is an Effect or a list of actions; run it inside an Effect.
// eslint-disable-next-line @typescript-eslint/no-explicit-any
const runAction = (action: any): Effect.Effect<void> =>
  Array.isArray(action)
    ? Effect.forEach(action as ReadonlyArray<unknown>, (a) => runAction(a), { discard: true })
    : (action as Effect.Effect<void>)

const withNaming = Effect.fnUntraced(function* (props: {
  readonly kind: Kind
  readonly targetId: number
}) {
  const store = yield* FilesStore
  const nav = yield* navigation()
  const kind = props.kind
  const targetId = props.targetId
  const folders = yield* store.select.folders.get
  const files = yield* store.select.files.get
  const text = yield* UiState.make("text", Schema.String, initialName(kind, targetId, folders, files))
  const error = yield* UiState.make("error", Schema.String, "")
  const input = yield* Handle.make

  const moveToRenamed = Effect.flatMap(store.select.folders.get, (now) =>
    nav.replace(segmentsOf(now, targetId)),
  )

  const commit = (name: string) => {
    if (kind === "newFolder") return store.commands.folderCreated({ parentId: targetId, name })
    if (kind === "renameFile") return store.commands.fileRenamed({ id: targetId, name })
    return Effect.andThen(store.commands.folderRenamed({ id: targetId, name }), moveToRenamed)
  }

  const attempt = Effect.fnUntraced(function* (raw: string) {
    const name = raw.trim()
    const nowFolders = yield* store.select.folders.get
    const nowFiles = yield* store.select.files.get
    const problem = nameProblem(name, takenNames(kind, targetId, nowFolders, nowFiles))
    if (problem !== "") return problem
    yield* commit(name)
    return ""
  })

  return {
    title: titles[kind],
    confirm: confirms[kind],
    text,
    error,
    input,
    hasError: Reactive.map(error, (message) => message !== ""),
    needsClose: kind !== "renameFolder",
    attempt,
  }
})

export const NameDialog = compose(
  withProps({
    kind: Kind,
    targetId: Schema.Int,
    onClose: Props.Action,
  }),
  withNaming,
  withEffect((props: { readonly input: Handle.Handle }) => focusSoon(props.input)),
  withKey("Escape", (props) => props.onClose),
  withHandlers((props) => ({
    onSubmit: Effect.gen(function* () {
      const raw = yield* props.text.get
      const problem = yield* props.attempt(raw)
      if (problem !== "") {
        yield* UiState.set(props.error, problem)
        return
      }
      if (props.needsClose) yield* runAction(props.onClose)
    }),
  })),
)((props) => (
  <div role="dialog" aria-modal="true" aria-label={props.title} class="dialog">
    <form onSubmit={Events.prevent(props.onSubmit)}>
      <label>
        <span>Name</span>
        <input
          type="text"
          aria-label="Name"
          ref={props.input}
          value={props.text}
          onInput={(event) => UiState.set(props.text, event.currentTarget.value)}
        />
      </label>
      <Show when={props.hasError}>
        <p role="alert">{props.error}</p>
      </Show>
      <button type="submit">{props.confirm}</button>
      <button type="button" onClick={props.onClose}>
        Cancel
      </button>
    </form>
  </div>
))

const withCancel = () => Effect.map(Handle.make, (cancel) => ({ cancel }))

export const ConfirmDialog = compose(
  withProps({
    title: Schema.String,
    message: Props.Reactive(Schema.String),
    onConfirm: Props.Action,
    onClose: Props.Action,
  }),
  withCancel,
  withEffect((props: { readonly cancel: Handle.Handle }) => focusSoon(props.cancel)),
  withKey("Escape", (props) => props.onClose),
)((props) => (
  <div role="dialog" aria-modal="true" aria-label={props.title} class="dialog">
    <p>{props.message}</p>
    <button type="button" onClick={props.onConfirm}>
      Delete
    </button>
    <button type="button" ref={props.cancel} onClick={props.onClose}>
      Cancel
    </button>
  </div>
))
