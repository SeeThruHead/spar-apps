import { Effect, Stream } from "effect"

const setTitle = (title: string) =>
  Effect.sync(() => {
    if (typeof document !== "undefined") {
      document.title = title
    }
  })

export const titled = (title: { readonly changes: Stream.Stream<string> }) =>
  Effect.forkScoped(Stream.runForEach(title.changes, setTitle))
