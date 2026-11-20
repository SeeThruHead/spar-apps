import { Effect, Schema } from "effect"
import { Query } from "spar"
import { PageData, PageInput, ServerUnreachable, SpaceData } from "./api.ts"
import { Server } from "./server/Server.ts"

export class SpaceQuery extends Query.Tag<SpaceQuery>()("wiki/Space", {
  input: Schema.String,
  success: Schema.NullOr(SpaceData),
  failure: ServerUnreachable,
  load: (spaceId: string) =>
    Effect.flatMap(Effect.service(Server), (server) => server.getSpace(spaceId)),
  staleAfter: "5 minutes",
}) {}

export class PageQuery extends Query.Tag<PageQuery>()("wiki/Page", {
  input: PageInput,
  success: Schema.NullOr(PageData),
  failure: ServerUnreachable,
  load: (input: PageInput) =>
    Effect.flatMap(Effect.service(Server), (server) => server.getPage(input.space, input.page)),
  staleAfter: "5 minutes",
}) {}
