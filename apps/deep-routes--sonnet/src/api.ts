import { Schema } from "effect"

export class ServerUnreachable extends Schema.TaggedError<
  ServerUnreachable,
  { readonly brand: unique symbol }
>()("ServerUnreachable", {}) {
  override get message() {
    return "The server did not answer."
  }
}

export const Named = Schema.Struct({ name: Schema.String })

export type Named = typeof Named.Type

export const Titled = Schema.Struct({ title: Schema.String, authorId: Schema.String })

export type Titled = typeof Titled.Type
