import { Effect, Schema } from "effect"
import { Router } from "spar"

export const rootRoute = Router.route("/")

export const folder0 = Router.route("/f/")

export const folder0Bare = Router.route("/f")

export const folder1 = Router.route("/f/:s1", Schema.Struct({ s1: Schema.String }))

export const folder2 = Router.route(
  "/f/:s1/:s2",
  Schema.Struct({ s1: Schema.String, s2: Schema.String }),
)

export const folder3 = Router.route(
  "/f/:s1/:s2/:s3",
  Schema.Struct({ s1: Schema.String, s2: Schema.String, s3: Schema.String }),
)

export const folder4 = Router.route(
  "/f/:s1/:s2/:s3/:s4",
  Schema.Struct({
    s1: Schema.String,
    s2: Schema.String,
    s3: Schema.String,
    s4: Schema.String,
  }),
)

const at = (segments: ReadonlyArray<string>, index: number): string => segments[index] ?? ""

export const hrefOf = (segments: ReadonlyArray<string>): string =>
  `/f/${segments.map(encodeURIComponent).join("/")}`

export const navigation = Effect.gen(function* () {
  const router = yield* Router.Router

  const go = (segments: ReadonlyArray<string>) => {
    switch (segments.length) {
      case 1:
        return router.go(folder1, { s1: at(segments, 0) })
      case 2:
        return router.go(folder2, { s1: at(segments, 0), s2: at(segments, 1) })
      case 3:
        return router.go(folder3, { s1: at(segments, 0), s2: at(segments, 1), s3: at(segments, 2) })
      case 4:
        return router.go(folder4, {
          s1: at(segments, 0),
          s2: at(segments, 1),
          s3: at(segments, 2),
          s4: at(segments, 3),
        })
      default:
        return router.go(folder0, {})
    }
  }

  const replace = (segments: ReadonlyArray<string>) => {
    switch (segments.length) {
      case 1:
        return router.replace(folder1, { s1: at(segments, 0) })
      case 2:
        return router.replace(folder2, { s1: at(segments, 0), s2: at(segments, 1) })
      case 3:
        return router.replace(folder3, {
          s1: at(segments, 0),
          s2: at(segments, 1),
          s3: at(segments, 2),
        })
      case 4:
        return router.replace(folder4, {
          s1: at(segments, 0),
          s2: at(segments, 1),
          s3: at(segments, 2),
          s4: at(segments, 3),
        })
      default:
        return router.replace(folder0, {})
    }
  }

  return { go, replace }
})
