import { Layer } from "effect"
import { SecureRandom } from "effect/crypto"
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
import { Handbook } from "./server/Handbook.ts"

export { Root } from "./Pages.tsx"

export const layer = Layer.mergeAll(
  CompanyQuery.live,
  DepartmentQuery.live,
  TeamQuery.live,
  MemberQuery.live,
  DocumentQuery.live,
  AuthorQuery.live,
).pipe(
  Layer.provideMerge(Layer.mergeAll(Handbook.layer, Router.Router.layerBrowser)),
  Layer.provide(SecureRandom.layerWebCrypto),
)
