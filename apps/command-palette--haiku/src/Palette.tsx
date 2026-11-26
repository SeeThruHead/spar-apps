import { Effect, Schema } from "effect"
import {
  For,
  Handle,
  Props,
  Reactive,
  Show,
  UiState,
  compose,
  withEffect,
  withHandlers,
  withProps,
  withUiState,
} from "spar"
import { firstMatch, matchingNames, steppedMatch } from "./commands.ts"

const withInput = Effect.fnUntraced(function* () {
  const input = yield* Handle.make
  return { input }
})

const withFocusOnMount = withEffect((props: { readonly input: Handle.Handle }) =>
  Effect.gen(function* () {
    yield* Effect.yieldNow
    yield* Handle.focus(props.input)
  }),
)

export const Palette = compose(
  withProps({ onClose: Props.Action, onRun: Props.Callback(Schema.String) }),
  withUiState("filter", Schema.String, ""),
  withUiState("active", Schema.String, firstMatch("")),
  withInput,
  withFocusOnMount,
  withHandlers((props) => {
    const move = (step: number) =>
      Effect.gen(function* () {
        const text = yield* props.filter.get
        const now = yield* props.active.get
        yield* UiState.set(props.active, steppedMatch(text, now, step))
      })
    const runActive = Effect.gen(function* () {
      const now = yield* props.active.get
      return props.onRun(now)
    })
    return {
      shown: Reactive.map(props.filter, matchingNames),
      noMatches: Reactive.map(props.filter, (text) => matchingNames(text).length === 0),
      onFilter: (text: string) => [
        UiState.set(props.filter, text),
        UiState.set(props.active, firstMatch(text)),
      ],
      onKey: (key: string) =>
        key === "ArrowDown"
          ? move(1)
          : key === "ArrowUp"
            ? move(-1)
            : key === "Escape"
              ? props.onClose
              : key === "Enter"
                ? runActive
                : [],
    }
  }),
)((props) => (
  <div role="dialog" aria-modal="true" aria-label="Command palette" class="palette">
    <input
      ref={props.input}
      type="text"
      role="textbox"
      aria-label="Filter commands"
      value={props.filter}
      onInput={(event) => props.onFilter(event.currentTarget.value)}
      onKeydown={(event) => props.onKey(event.key)}
    />
    <Show when={props.noMatches}>
      <p>No matching commands</p>
    </Show>
    <ul role="listbox" aria-label="Commands">
      <For each={props.shown} by={(name) => name}>
        {(name, key) => (
          <li
            role="option"
            aria-selected={Reactive.map(props.active, (now) => now === key)}
            onClick={() => props.onRun(String(key))}
          >
            {Reactive.map(name, (text) => text)}
          </li>
        )}
      </For>
    </ul>
  </div>
))
