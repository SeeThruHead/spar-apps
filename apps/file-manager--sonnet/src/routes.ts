import { Effect, Schema } from "effect"
import { Router } from "spar"

export const root = Router.route("/")

export const home = Router.route("/f/")

export const homeBare = Router.route("/f")

export const depth1 = Router.route("/f/:s0", Schema.Struct({ s0: Schema.String }))

export const depth2 = Router.route(
  "/f/:s0/:s1",
  Schema.Struct({ s0: Schema.String, s1: Schema.String }),
)

export const depth3 = Router.route(
  "/f/:s0/:s1/:s2",
  Schema.Struct({ s0: Schema.String, s1: Schema.String, s2: Schema.String }),
)

export const depth4 = Router.route(
  "/f/:s0/:s1/:s2/:s3",
  Schema.Struct({ s0: Schema.String, s1: Schema.String, s2: Schema.String, s3: Schema.String }),
)

export const depth5 = Router.route(
  "/f/:s0/:s1/:s2/:s3/:s4",
  Schema.Struct({
    s0: Schema.String,
    s1: Schema.String,
    s2: Schema.String,
    s3: Schema.String,
    s4: Schema.String,
  }),
)

export const depth6 = Router.route(
  "/f/:s0/:s1/:s2/:s3/:s4/:s5",
  Schema.Struct({
    s0: Schema.String,
    s1: Schema.String,
    s2: Schema.String,
    s3: Schema.String,
    s4: Schema.String,
    s5: Schema.String,
  }),
)

export const navigation = Effect.fnUntraced(function* () {
  const router = yield* Router.Router
  const at = (segments: ReadonlyArray<string>, index: number): string => segments[index] ?? ""

  const link = (segments: ReadonlyArray<string>) => {
    const s = (index: number) => at(segments, index)
    if (segments.length === 1) return router.link(depth1, { s0: s(0) })
    if (segments.length === 2) return router.link(depth2, { s0: s(0), s1: s(1) })
    if (segments.length === 3) return router.link(depth3, { s0: s(0), s1: s(1), s2: s(2) })
    if (segments.length === 4) {
      return router.link(depth4, { s0: s(0), s1: s(1), s2: s(2), s3: s(3) })
    }
    if (segments.length === 5) {
      return router.link(depth5, { s0: s(0), s1: s(1), s2: s(2), s3: s(3), s4: s(4) })
    }
    if (segments.length === 6) {
      return router.link(depth6, { s0: s(0), s1: s(1), s2: s(2), s3: s(3), s4: s(4), s5: s(5) })
    }
    return router.link(home, {})
  }

  const go = (segments: ReadonlyArray<string>) => {
    const s = (index: number) => at(segments, index)
    if (segments.length === 1) return router.go(depth1, { s0: s(0) })
    if (segments.length === 2) return router.go(depth2, { s0: s(0), s1: s(1) })
    if (segments.length === 3) return router.go(depth3, { s0: s(0), s1: s(1), s2: s(2) })
    if (segments.length === 4) return router.go(depth4, { s0: s(0), s1: s(1), s2: s(2), s3: s(3) })
    if (segments.length === 5) {
      return router.go(depth5, { s0: s(0), s1: s(1), s2: s(2), s3: s(3), s4: s(4) })
    }
    if (segments.length === 6) {
      return router.go(depth6, { s0: s(0), s1: s(1), s2: s(2), s3: s(3), s4: s(4), s5: s(5) })
    }
    return router.go(home, {})
  }

  const replace = (segments: ReadonlyArray<string>) => {
    const s = (index: number) => at(segments, index)
    if (segments.length === 1) return router.replace(depth1, { s0: s(0) })
    if (segments.length === 2) return router.replace(depth2, { s0: s(0), s1: s(1) })
    if (segments.length === 3) return router.replace(depth3, { s0: s(0), s1: s(1), s2: s(2) })
    if (segments.length === 4) {
      return router.replace(depth4, { s0: s(0), s1: s(1), s2: s(2), s3: s(3) })
    }
    if (segments.length === 5) {
      return router.replace(depth5, { s0: s(0), s1: s(1), s2: s(2), s3: s(3), s4: s(4) })
    }
    if (segments.length === 6) {
      return router.replace(depth6, { s0: s(0), s1: s(1), s2: s(2), s3: s(3), s4: s(4), s5: s(5) })
    }
    return router.replace(home, {})
  }

  return { link, go, replace }
})
