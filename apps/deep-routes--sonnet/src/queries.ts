import { Effect, Layer, Schema } from "effect"
import { Query } from "spar"
import { Server } from "./server/Server.ts"

export const NamedResult = Schema.Struct({ name: Schema.String })

export const DocResult = Schema.Struct({ title: Schema.String, authorId: Schema.String })

const common = {
  input: Schema.String,
  failure: Schema.Never,
  staleAfter: "30 seconds",
} as const

export class CompanyQuery extends Query.Tag<CompanyQuery>()("handbook/Company", {
  ...common,
  success: NamedResult,
  load: (id: string) => Effect.flatMap(Effect.service(Server), (server) => server.company(id)),
}) {}

export class DepartmentQuery extends Query.Tag<DepartmentQuery>()("handbook/Department", {
  ...common,
  success: NamedResult,
  load: (id: string) => Effect.flatMap(Effect.service(Server), (server) => server.department(id)),
}) {}

export class TeamQuery extends Query.Tag<TeamQuery>()("handbook/Team", {
  ...common,
  success: NamedResult,
  load: (id: string) => Effect.flatMap(Effect.service(Server), (server) => server.team(id)),
}) {}

export class MemberQuery extends Query.Tag<MemberQuery>()("handbook/Member", {
  ...common,
  success: NamedResult,
  load: (id: string) => Effect.flatMap(Effect.service(Server), (server) => server.member(id)),
}) {}

export class DocumentQuery extends Query.Tag<DocumentQuery>()("handbook/Document", {
  ...common,
  success: DocResult,
  load: (id: string) => Effect.flatMap(Effect.service(Server), (server) => server.document(id)),
}) {}

export class AuthorQuery extends Query.Tag<AuthorQuery>()("handbook/Author", {
  ...common,
  success: NamedResult,
  load: (id: string) => Effect.flatMap(Effect.service(Server), (server) => server.author(id)),
}) {}

export const queries = Layer.mergeAll(
  CompanyQuery.live,
  DepartmentQuery.live,
  TeamQuery.live,
  MemberQuery.live,
  DocumentQuery.live,
  AuthorQuery.live,
)
