import { Effect } from "effect"
import type { Scope } from "effect"
import type { Entry } from "../Corpus.ts"
import * as Paths from "../Paths.ts"

export type Target = {
  readonly app: string
  readonly spec: string
  readonly url: string
  readonly verifyUrl: string | null
}

const answerFrom = (dist: string, page: string) => async (request: Request): Promise<Response> => {
  const path = decodeURIComponent(new URL(request.url).pathname)
  const asset = Bun.file(`${dist}${path}`)
  const isAsset = path !== "/" && !path.endsWith("/") && (await asset.exists())

  return new Response(isAsset ? asset : Bun.file(`${dist}/${page}`), {
    headers: isAsset ? {} : { "content-type": "text/html; charset=utf-8" },
  })
}

const served = (dist: string, page: string): Effect.Effect<string, never, Scope.Scope> =>
  Effect.map(
    Effect.acquireRelease(
      Effect.sync(() => Bun.serve({ port: 0, hostname: "127.0.0.1", fetch: answerFrom(dist, page) })),
      (server) => Effect.promise(() => server.stop(true)),
    ),
    (server) => `http://127.0.0.1:${server.port}`,
  )

const targetOf: (entry: Entry) => Effect.Effect<Target, never, Scope.Scope> = Effect.fnUntraced(function* (entry) {
  const dist = `${Paths.apps}/${entry.app}/dist`
  const hasVerify = yield* Effect.promise(() => Bun.file(`${dist}/verify.html`).exists())

  return {
    app: entry.app,
    spec: entry.generation.spec,
    url: yield* served(dist, "index.html"),
    verifyUrl: hasVerify ? yield* served(dist, "verify.html") : null,
  }
})

export const all = (entries: ReadonlyArray<Entry>): Effect.Effect<ReadonlyArray<Target>, never, Scope.Scope> =>
  Effect.forEach(
    entries.filter((entry) => entry.built),
    targetOf,
  )
