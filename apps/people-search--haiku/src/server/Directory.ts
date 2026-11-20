import { Context, Duration, Effect, Layer } from "effect"

const names: ReadonlyArray<string> = [
  "Ada Lovelace",
  "Adam Smith",
  "Adele Goldberg",
  "Alan Turing",
  "Alan Kay",
  "Barbara Liskov",
  "Grace Hopper",
  "Margaret Hamilton",
]

const delayFor = (text: string): Duration.Duration =>
  Duration.millis(text.length === 1 ? 900 : text.length === 2 ? 500 : 100)

const matching = (text: string): ReadonlyArray<string> =>
  names.filter((name) => name.toLowerCase().includes(text.toLowerCase()))

export class Directory extends Context.Service<
  Directory,
  {
    readonly search: (text: string) => Effect.Effect<ReadonlyArray<string>>
  }
>()("people-search/Directory") {
  static readonly layer = Layer.succeed(
    Directory,
    Directory.of({
      search: (text) => Effect.as(Effect.sleep(delayFor(text)), matching(text)),
    }),
  )
}
