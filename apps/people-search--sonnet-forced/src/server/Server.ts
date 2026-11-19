import { Context, Duration, Effect, Layer } from "effect"

export const directory: ReadonlyArray<string> = [
  "Ada Lovelace",
  "Adam Smith",
  "Adele Goldberg",
  "Alan Turing",
  "Alan Kay",
  "Barbara Liskov",
  "Grace Hopper",
  "Margaret Hamilton",
]

const delayFor = (text: string): number =>
  text.length === 1 ? 900 : text.length === 2 ? 500 : 100

export class Server extends Context.Service<
  Server,
  {
    readonly search: (text: string) => Effect.Effect<ReadonlyArray<string>>
  }
>()("people/Server") {
  static readonly layer = Layer.succeed(
    Server,
    Server.of({
      search: (text) =>
        Effect.as(
          Effect.sleep(Duration.millis(delayFor(text))),
          directory.filter((name) => name.toLowerCase().includes(text.toLowerCase())),
        ),
    }),
  )
}
