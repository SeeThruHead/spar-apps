import { Layer } from "effect"
import { Router } from "spar"
import "./styles.css"
import {
  AuthorQuery,
  CompanyQuery,
  DepartmentQuery,
  DocumentQuery,
  MemberQuery,
  TeamQuery,
} from "./queries.ts"
import { Server } from "./server/Server.ts"

export { Root } from "./Handbook.tsx"

export const layer = Layer.merge(
  Layer.provide(
    Layer.mergeAll(
      CompanyQuery.live,
      DepartmentQuery.live,
      TeamQuery.live,
      MemberQuery.live,
      DocumentQuery.live,
      AuthorQuery.live,
    ),
    Server.layer,
  ),
  Router.Router.layerBrowser,
)
