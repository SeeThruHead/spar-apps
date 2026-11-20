import { Effect, Schema } from "effect"
import { Query } from "spar"
import { Doc, HandbookUnreachable, Named, Server } from "./server/Server.ts"

export class CompanyQuery extends Query.Tag<CompanyQuery>()("handbook/Company", {
  input: Schema.String,
  success: Named,
  failure: HandbookUnreachable,
  load: (id: string) => Effect.flatMap(Effect.service(Server), (server) => server.company(id)),
  staleAfter: "30 seconds",
}) {}

export class DepartmentQuery extends Query.Tag<DepartmentQuery>()("handbook/Department", {
  input: Schema.String,
  success: Named,
  failure: HandbookUnreachable,
  load: (id: string) => Effect.flatMap(Effect.service(Server), (server) => server.department(id)),
  staleAfter: "30 seconds",
}) {}

export class TeamQuery extends Query.Tag<TeamQuery>()("handbook/Team", {
  input: Schema.String,
  success: Named,
  failure: HandbookUnreachable,
  load: (id: string) => Effect.flatMap(Effect.service(Server), (server) => server.team(id)),
  staleAfter: "30 seconds",
}) {}

export class MemberQuery extends Query.Tag<MemberQuery>()("handbook/Member", {
  input: Schema.String,
  success: Named,
  failure: HandbookUnreachable,
  load: (id: string) => Effect.flatMap(Effect.service(Server), (server) => server.member(id)),
  staleAfter: "30 seconds",
}) {}

export class DocumentQuery extends Query.Tag<DocumentQuery>()("handbook/Document", {
  input: Schema.String,
  success: Doc,
  failure: HandbookUnreachable,
  load: (id: string) => Effect.flatMap(Effect.service(Server), (server) => server.document(id)),
  staleAfter: "30 seconds",
}) {}

export class AuthorQuery extends Query.Tag<AuthorQuery>()("handbook/Author", {
  input: Schema.String,
  success: Named,
  failure: HandbookUnreachable,
  load: (authorId: string) =>
    Effect.flatMap(Effect.service(Server), (server) => server.author(authorId)),
  staleAfter: "30 seconds",
}) {}
