import { Effect, Schema } from "effect"
import { Query } from "spar"
import { Doc, Named } from "./model.ts"
import { Handbook } from "./server/Handbook.ts"

export class CompanyQuery extends Query.Tag<CompanyQuery>()("handbook/Company", {
  input: Schema.String,
  success: Named,
  failure: Schema.Never,
  load: (id: string) => Effect.flatMap(Effect.service(Handbook), (server) => server.company(id)),
  staleAfter: "10 minutes",
}) {}

export class DepartmentQuery extends Query.Tag<DepartmentQuery>()("handbook/Department", {
  input: Schema.String,
  success: Named,
  failure: Schema.Never,
  load: (id: string) =>
    Effect.flatMap(Effect.service(Handbook), (server) => server.department(id)),
  staleAfter: "10 minutes",
}) {}

export class TeamQuery extends Query.Tag<TeamQuery>()("handbook/Team", {
  input: Schema.String,
  success: Named,
  failure: Schema.Never,
  load: (id: string) => Effect.flatMap(Effect.service(Handbook), (server) => server.team(id)),
  staleAfter: "10 minutes",
}) {}

export class MemberQuery extends Query.Tag<MemberQuery>()("handbook/Member", {
  input: Schema.String,
  success: Named,
  failure: Schema.Never,
  load: (id: string) => Effect.flatMap(Effect.service(Handbook), (server) => server.member(id)),
  staleAfter: "10 minutes",
}) {}

export class DocumentQuery extends Query.Tag<DocumentQuery>()("handbook/Document", {
  input: Schema.String,
  success: Doc,
  failure: Schema.Never,
  load: (id: string) => Effect.flatMap(Effect.service(Handbook), (server) => server.document(id)),
  staleAfter: "10 minutes",
}) {}

export class AuthorQuery extends Query.Tag<AuthorQuery>()("handbook/Author", {
  input: Schema.String,
  success: Named,
  failure: Schema.Never,
  load: (authorId: string) =>
    Effect.flatMap(Effect.service(Handbook), (server) => server.author(authorId)),
  staleAfter: "10 minutes",
}) {}
