import { Effect, Schema } from "effect"
import { Query } from "spar"
import { Named, Titled } from "./data.ts"
import { Server } from "./server/Server.ts"

const staleAfter = "10 minutes"

export class CompanyQuery extends Query.Tag<CompanyQuery>()("handbook/Company", {
  input: Schema.String,
  success: Named,
  failure: Schema.Never,
  load: (id: string) => Effect.flatMap(Effect.service(Server), (server) => server.company(id)),
  staleAfter,
}) {}

export class DepartmentQuery extends Query.Tag<DepartmentQuery>()("handbook/Department", {
  input: Schema.String,
  success: Named,
  failure: Schema.Never,
  load: (id: string) => Effect.flatMap(Effect.service(Server), (server) => server.department(id)),
  staleAfter,
}) {}

export class TeamQuery extends Query.Tag<TeamQuery>()("handbook/Team", {
  input: Schema.String,
  success: Named,
  failure: Schema.Never,
  load: (id: string) => Effect.flatMap(Effect.service(Server), (server) => server.team(id)),
  staleAfter,
}) {}

export class MemberQuery extends Query.Tag<MemberQuery>()("handbook/Member", {
  input: Schema.String,
  success: Named,
  failure: Schema.Never,
  load: (id: string) => Effect.flatMap(Effect.service(Server), (server) => server.member(id)),
  staleAfter,
}) {}

export class DocumentQuery extends Query.Tag<DocumentQuery>()("handbook/Document", {
  input: Schema.String,
  success: Titled,
  failure: Schema.Never,
  load: (id: string) => Effect.flatMap(Effect.service(Server), (server) => server.document(id)),
  staleAfter,
}) {}

export class AuthorQuery extends Query.Tag<AuthorQuery>()("handbook/Author", {
  input: Schema.String,
  success: Named,
  failure: Schema.Never,
  load: (authorId: string) =>
    Effect.flatMap(Effect.service(Server), (server) => server.author(authorId)),
  staleAfter,
}) {}
