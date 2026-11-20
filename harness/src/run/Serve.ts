import { Effect, Schedule } from "effect"
import type { Scope } from "effect"
import { FetchHttpClient, HttpClient } from "effect/http"
import type { Entry } from "../Corpus.ts"
import * as Paths from "../Paths.ts"

export type Target = {
  readonly app: string
  readonly spec: string
  readonly url: string
  readonly verifyUrl: string | null
  readonly ssr: boolean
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

const freePort = Effect.sync(() => {
  const probe = Bun.listen({ port: 0, hostname: "127.0.0.1", socket: { data: () => undefined } })
  const port = probe.port

  probe.stop(true)

  return port
})

const answering = (url: string) =>
  HttpClient.get(url).pipe(
    Effect.retry({ schedule: Schedule.spaced("200 millis"), times: 75 }),
    Effect.asVoid,
    Effect.orDie,
    Effect.provide(FetchHttpClient.layer),
  )

const ownServer: (app: string, marker: Readonly<Record<string, string>>) => Effect.Effect<string, never, Scope.Scope> =
  Effect.fnUntraced(function* (app, marker) {
    const port = yield* freePort

    yield* Effect.acquireRelease(
      Effect.sync(() =>
        Bun.spawn(["bun", "src/entry/server.ts"], {
          cwd: `${Paths.apps}/${app}`,
          env: { ...Bun.env, ...marker, PORT: String(port) },
          stdout: "ignore",
          stderr: "ignore",
        }),
      ),
      (child) =>
        Effect.promise(() => {
          child.kill()

          return child.exited
        }),
    )

    const url = `http://127.0.0.1:${port}`

    yield* answering(url)

    return url
  })

const targetOf = (marker: Readonly<Record<string, string>>) =>
  Effect.fnUntraced(function* (entry: Entry) {
    const root = `${Paths.apps}/${entry.app}`
    const ssr = yield* Effect.promise(() => Bun.file(`${root}/src/entry/server.ts`).exists())
    if (ssr) return { app: entry.app, spec: entry.generation.spec, url: yield* ownServer(entry.app, marker), verifyUrl: null, ssr }

    const hasVerify = yield* Effect.promise(() => Bun.file(`${root}/dist/verify.html`).exists())

    return {
      app: entry.app,
      spec: entry.generation.spec,
      url: yield* served(`${root}/dist`, "index.html"),
      verifyUrl: hasVerify ? yield* served(`${root}/dist`, "verify.html") : null,
      ssr,
    }
  })

export const all = (
  entries: ReadonlyArray<Entry>,
  marker: Readonly<Record<string, string>>,
): Effect.Effect<ReadonlyArray<Target>, never, Scope.Scope> =>
  Effect.forEach(
    entries.filter((entry) => entry.built),
    targetOf(marker),
  )
