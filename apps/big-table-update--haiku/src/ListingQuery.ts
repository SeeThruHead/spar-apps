import { Effect, Schema } from "effect"
import { Query } from "spar"
import { Listing, Server } from "./server/Server.ts"

export class ListingQuery extends Query.Tag<ListingQuery>()("ticker/Listing", {
  input: Schema.Void,
  success: Schema.Array(Listing),
  failure: Schema.String,
  load: () => Effect.flatMap(Effect.service(Server), (server) => server.listing),
  staleAfter: "1 hour",
}) {}
