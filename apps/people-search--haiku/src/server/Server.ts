import { Context, Duration, Effect, Layer, Schema } from "effect"

export const Person = Schema.Struct({ id: Schema.Int, name: Schema.String })

export type Person = typeof Person.Type

export class ServerUnreachable extends Schema.TaggedError<
  ServerUnreachable,
  { readonly brand: unique symbol }
>()("ServerUnreachable", {}) {
  override get message() {
    return "The server did not answer. Try the search again."
  }
}

export const directory: ReadonlyArray<Person> = [
  { id: 1, name: "Ada Lovelace" },
  { id: 2, name: "Adam Smith" },
  { id: 3, name: "Adele Goldberg" },
  { id: 4, name: "Alan Turing" },
  { id: 5, name: "Alan Kay" },
  { id: 6, name: "Barbara Liskov" },
  { id: 7, name: "Grace Hopper" },
  { id: 8, name: "Margaret Hamilton" },
]

export const delayOf = (length: number): Duration.Duration =>
  Duration.millis(length === 1 ? 900 : length === 2 ? 500 : 100)

export const matching = (text: string): ReadonlyArray<Person> =>
  directory.filter((person) => person.name.toLowerCase().includes(text.toLowerCase()))

export class Server extends Context.Service<
  Server,
  {
    readonly search: (text: string) => Effect.Effect<ReadonlyArray<Person>, ServerUnreachable>
  }
>()("people-search/Server") {
  static readonly layer = Layer.succeed(
    Server,
    Server.of({
      search: (text) =>
        Effect.as(Effect.sleep(delayOf(text.length)), matching(text)),
    }),
  )
}
