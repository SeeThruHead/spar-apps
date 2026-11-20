import { Effect, Schema } from "effect"
import { Query } from "spar"
import { Directory } from "./server/Directory.ts"

export class SearchQuery extends Query.Tag<SearchQuery>()("people-search/Search", {
  input: Schema.String,
  success: Schema.Array(Schema.String),
  failure: Schema.String,
  load: (text) => Effect.flatMap(Effect.service(Directory), (directory) => directory.search(text)),
}) {}
