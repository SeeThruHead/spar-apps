import { Effect, Schema } from "effect"
import { Query } from "spar"
import { Page, PageKey, Space } from "./model.ts"
import { Wiki } from "./server/Wiki.ts"

export class SpaceQuery extends Query.Tag<SpaceQuery>()("wiki/Space", {
  input: Schema.String,
  success: Schema.NullOr(Space),
  failure: Schema.Never,
  load: (spaceId: string) => Effect.flatMap(Effect.service(Wiki), (wiki) => wiki.getSpace(spaceId)),
  staleAfter: "5 minutes",
}) {}

export class PageQuery extends Query.Tag<PageQuery>()("wiki/Page", {
  input: PageKey,
  success: Schema.NullOr(Page),
  failure: Schema.Never,
  load: (key: PageKey) =>
    Effect.flatMap(Effect.service(Wiki), (wiki) => wiki.getPage(key.space, key.page)),
  staleAfter: "5 minutes",
}) {}
