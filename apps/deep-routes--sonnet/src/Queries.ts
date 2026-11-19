import { Effect, Layer, Schema } from "effect"
import { Query } from "spar"
import { Named, ServerUnreachable, Titled } from "./api.ts"
import { Handbook } from "./server/Handbook.ts"

const shape = {
  input: Schema.String,
  failure: ServerUnreachable,
  staleAfter: "30 seconds",
} as const

export class CompanyQuery extends Query.Tag<CompanyQuery>()("handbook/Company", {
  ...shape,
  success: Named,
  load: (id: string) => Effect.flatMap(Effect.service(Handbook), (server) => server.company(id)),
}) {}

export class DepartmentQuery extends Query.Tag<DepartmentQuery>()("handbook/Department", {
  ...shape,
  success: Named,
  load: (id: string) => Effect.flatMap(Effect.service(Handbook), (server) => server.department(id)),
}) {}

export class TeamQuery extends Query.Tag<TeamQuery>()("handbook/Team", {
  ...shape,
  success: Named,
  load: (id: string) => Effect.flatMap(Effect.service(Handbook), (server) => server.team(id)),
}) {}

export class MemberQuery extends Query.Tag<MemberQuery>()("handbook/Member", {
  ...shape,
  success: Named,
  load: (id: string) => Effect.flatMap(Effect.service(Handbook), (server) => server.member(id)),
}) {}

export class DocumentQuery extends Query.Tag<DocumentQuery>()("handbook/Document", {
  ...shape,
  success: Titled,
  load: (id: string) => Effect.flatMap(Effect.service(Handbook), (server) => server.document(id)),
}) {}

export class AuthorQuery extends Query.Tag<AuthorQuery>()("handbook/Author", {
  ...shape,
  success: Named,
  load: (id: string) => Effect.flatMap(Effect.service(Handbook), (server) => server.author(id)),
}) {}

export const queries = Layer.mergeAll(
  CompanyQuery.live,
  DepartmentQuery.live,
  TeamQuery.live,
  MemberQuery.live,
  DocumentQuery.live,
  AuthorQuery.live,
)
