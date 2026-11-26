import { Effect, Layer, Schema } from "effect"
import { Query } from "spar"
import { Server } from "./server/Server.ts"

const Named = Schema.Struct({ name: Schema.String })

const Written = Schema.Struct({ title: Schema.String, authorId: Schema.String })

export class CompanyQuery extends Query.Tag<CompanyQuery>()("handbook/Company", {
  input: Schema.String,
  success: Named,
  failure: Schema.String,
  load: (id: string) => Effect.flatMap(Effect.service(Server), (server) => server.company(id)),
  staleAfter: "10 minutes",
}) {}

export class DepartmentQuery extends Query.Tag<DepartmentQuery>()("handbook/Department", {
  input: Schema.String,
  success: Named,
  failure: Schema.String,
  load: (id: string) => Effect.flatMap(Effect.service(Server), (server) => server.department(id)),
  staleAfter: "10 minutes",
}) {}

export class TeamQuery extends Query.Tag<TeamQuery>()("handbook/Team", {
  input: Schema.String,
  success: Named,
  failure: Schema.String,
  load: (id: string) => Effect.flatMap(Effect.service(Server), (server) => server.team(id)),
  staleAfter: "10 minutes",
}) {}

export class MemberQuery extends Query.Tag<MemberQuery>()("handbook/Member", {
  input: Schema.String,
  success: Named,
  failure: Schema.String,
  load: (id: string) => Effect.flatMap(Effect.service(Server), (server) => server.member(id)),
  staleAfter: "10 minutes",
}) {}

export class DocumentQuery extends Query.Tag<DocumentQuery>()("handbook/Document", {
  input: Schema.String,
  success: Written,
  failure: Schema.String,
  load: (id: string) => Effect.flatMap(Effect.service(Server), (server) => server.document(id)),
  staleAfter: "10 minutes",
}) {}

export class AuthorQuery extends Query.Tag<AuthorQuery>()("handbook/Author", {
  input: Schema.String,
  success: Named,
  failure: Schema.String,
  load: (authorId: string) =>
    Effect.flatMap(Effect.service(Server), (server) => server.author(authorId)),
  staleAfter: "10 minutes",
}) {}

export const queries = Layer.mergeAll(
  CompanyQuery.live,
  DepartmentQuery.live,
  TeamQuery.live,
  MemberQuery.live,
  DocumentQuery.live,
  AuthorQuery.live,
)
