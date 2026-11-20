import { Effect, Schema } from "effect"
import { Events, Reactive, Show, UiState, compose } from "spar"
import { makeOps } from "./Ops.ts"

const withAdd = () =>
  Effect.gen(function* () {
    const ops = yield* makeOps
    const heading = yield* UiState.make("heading", Schema.String, "")
    const body = yield* UiState.make("body", Schema.String, "")
    const error = yield* UiState.make("error", Schema.String, "")

    const onSubmit = Effect.gen(function* () {
      const typedHeading = yield* heading.get
      const typedBody = yield* body.get
      const problem = yield* ops.add(typedHeading, typedBody)
      if (problem !== null) {
        yield* UiState.set(error, problem)
        return
      }
      yield* UiState.set(error, "")
      yield* UiState.set(heading, "")
      yield* UiState.set(body, "")
    })

    return {
      heading,
      body,
      error,
      hasError: Reactive.map(error, (message) => message !== ""),
      onSubmit,
      onHeadingInput: (value: string) => UiState.set(heading, value),
      onBodyInput: (value: string) => UiState.set(body, value),
    }
  })

export const AddForm = compose(withAdd)((props) => (
  <form aria-label="Add section" onSubmit={Events.prevent(props.onSubmit)}>
    <label>
      Heading
      <input
        type="text"
        value={props.heading}
        onInput={(event) => props.onHeadingInput(event.currentTarget.value)}
      />
    </label>
    <label>
      Body
      <textarea
        value={props.body}
        onInput={(event) => props.onBodyInput(event.currentTarget.value)}
      />
    </label>
    <Show when={props.hasError}>
      <p role="alert">{props.error}</p>
    </Show>
    <button type="submit">Add section</button>
  </form>
))
