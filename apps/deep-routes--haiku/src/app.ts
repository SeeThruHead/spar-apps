import "./styles.css"
import { Layer } from "effect"
import { SecureRandom } from "effect/crypto"
import { Router } from "spar"
import { Root as HandbookRoot } from "./Pages.tsx"
import {
  AuthorQuery,
  CompanyQuery,
  DepartmentQuery,
  DocumentQuery,
  MemberQuery,
  TeamQuery,
} from "./queries.ts"
import { Server } from "./server/Server.ts"

export const Root = HandbookRoot

export const layer = Layer.mergeAll(
  CompanyQuery.live,
  DepartmentQuery.live,
  TeamQuery.live,
  MemberQuery.live,
  DocumentQuery.live,
  AuthorQuery.live,
  Router.Router.layerBrowser,
).pipe(Layer.provide(Server.layer), Layer.provide(SecureRandom.layerWebCrypto))
