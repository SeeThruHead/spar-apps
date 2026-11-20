import { Schema } from "effect"

export class ServerUnreachable extends Schema.TaggedError<
  ServerUnreachable,
  { readonly brand: unique symbol }
>()("ServerUnreachable", {}) {
  override get message() {
    return "The server did not answer."
  }
}

export const PageSummary = Schema.Struct({ id: Schema.String, title: Schema.String })

export type PageSummary = typeof PageSummary.Type

export const SpaceData = Schema.Struct({
  id: Schema.String,
  name: Schema.String,
  pages: Schema.Array(PageSummary),
})

export type SpaceData = typeof SpaceData.Type

export const PageData = Schema.Struct({
  id: Schema.String,
  title: Schema.String,
  body: Schema.String,
})

export type PageData = typeof PageData.Type

export const PageInput = Schema.Struct({ space: Schema.String, page: Schema.String })

export type PageInput = typeof PageInput.Type
