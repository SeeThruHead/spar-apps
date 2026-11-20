import { Effect, Schema } from "effect"
import { Query } from "spar"
import { Server } from "./server/Server.ts"

export class SeatsUnavailable extends Schema.TaggedError<
  SeatsUnavailable,
  { readonly brand: unique symbol }
>()("SeatsUnavailable", {}) {
  override get message() {
    return "The seats could not be loaded."
  }
}

export class SeatsQuery extends Query.Tag<SeatsQuery>()("seats/Seats", {
  input: Schema.Void,
  success: Schema.Array(Schema.String),
  failure: SeatsUnavailable,
  load: () => Effect.flatMap(Effect.service(Server), (server) => server.loadSeats),
  staleAfter: "1 hour",
  dropAfter: "1 hour",
}) {}
