import "./styles.css"
import { Layer } from "effect"
import { SecureRandom } from "effect/crypto"
import { Router } from "spar"
import {
  AuthorQuery,
  CompanyQuery,
  DepartmentQuery,
  DocumentQuery,
  MemberQuery,
  TeamQuery,
} from "./queries.ts"
import { Server } from "./server/Server.ts"
import { Shell } from "./shell.ts"

export const Root = Shell

export const layer = Layer.mergeAll(
  CompanyQuery.live,
  DepartmentQuery.live,
  TeamQuery.live,
  MemberQuery.live,
  DocumentQuery.live,
  AuthorQuery.live,
).pipe(
  Layer.provideMerge(Layer.mergeAll(Server.layer, Router.Router.layerBrowser)),
  Layer.provide(SecureRandom.layerWebCrypto),
)
