import { expect, test as base } from "@playwright/test"
import type { Browser, Page, TestInfo } from "@playwright/test"

type Span = {
  readonly name: string
  readonly traceId: string
  readonly spanId: string
  readonly parentSpanId: string | null
  readonly startedAt: number
  readonly endedAt: number | null
  readonly failed: boolean
  readonly attributes: Readonly<Record<string, string>>
}

type Moment = {
  readonly kind: string
  readonly name: string
  readonly detail: unknown
  readonly traceId: string
  readonly spanId: string
  readonly seq: number
}

type StoreShown = {
  readonly key: string
  readonly base: number
  readonly state: unknown
  readonly log: ReadonlyArray<{ readonly id: string; readonly action: string; readonly seq: number }>
}

type Snapshot = {
  readonly loaded: ReadonlyArray<string>
  readonly stores: ReadonlyArray<StoreShown>
  readonly moments: ReadonlyArray<Moment>
  readonly spans: ReadonlyArray<Span>
}

type Replayed = { readonly key: string; readonly state?: unknown; readonly failed?: string }

type Bridge = {
  readonly snapshot: () => Promise<Snapshot>
  readonly replay: (logs: Readonly<Record<string, unknown>>) => Promise<ReadonlyArray<Replayed>>
}

const snapshotOf = (page: Page): Promise<Snapshot | null> =>
  page.evaluate(async () => {
    const bridge: Bridge | undefined = Reflect.get(globalThis, "__corpus")
    if (bridge === undefined) return null

    return bridge.snapshot()
  })

const same = (left: unknown, right: unknown): boolean => JSON.stringify(left) === JSON.stringify(right)

const replayIn = async (browser: Browser, address: string, taken: Snapshot) => {
  const context = await browser.newContext()
  const fresh = await context.newPage()

  await fresh.goto(address)
  await fresh.waitForFunction(() => Reflect.get(globalThis, "__corpus") !== undefined)
  await fresh.waitForTimeout(150)

  const logs = Object.fromEntries(taken.stores.map((store) => [store.key, store.log]))
  const replayed = await fresh.evaluate(async (given) => {
    const bridge: Bridge | undefined = Reflect.get(globalThis, "__corpus")
    if (bridge === undefined) return []

    return bridge.replay(given)
  }, logs)

  await context.close()

  return taken.stores.flatMap((store) => {
    if (store.base > 0) return []

    const found = replayed.find((other) => other.key === store.key)
    if (found === undefined) return [{ store: store.key, problem: "The fresh page has no such store" }]
    if (found.failed !== undefined) return [{ store: store.key, problem: `The log could not be loaded: ${found.failed}` }]
    if (same(found.state, store.state)) return []

    return [
      {
        store: store.key,
        problem: "Replaying the log gives another state",
        expected: JSON.stringify(store.state).slice(0, 600),
        got: JSON.stringify(found.state).slice(0, 600),
      },
    ]
  })
}

const unloggedIn = (taken: Snapshot) => {
  const entrySpans = new Map(
    taken.spans.flatMap((span) => {
      const entry = span.attributes["spar.entry"]

      return entry === undefined ? [] : [[entry, span] as const]
    }),
  )
  const momentSpans = new Set(taken.moments.map((moment) => moment.spanId))

  const loaded = new Set(taken.loaded)

  return taken.stores.flatMap((store) =>
    store.log.flatMap((entry) => {
      if (loaded.has(entry.id)) return []

      const span = entrySpans.get(entry.id)
      if (span === undefined) return [{ store: store.key, action: entry.action, problem: "No span carries this entry" }]
      if (momentSpans.has(span.spanId)) return []

      return [{ store: store.key, action: entry.action, problem: "The log of everything has no moment for it" }]
    }),
  )
}

const brokenTracesIn = (taken: Snapshot) => {
  const byId = new Map(taken.spans.map((span) => [span.spanId, span]))
  const full = taken.spans.length >= 20_000

  return taken.spans.flatMap((span) => {
    if (span.parentSpanId === null) return []

    const parent = byId.get(span.parentSpanId)
    if (parent === undefined) return full ? [] : [{ span: span.name, problem: "Its parent span was never recorded" }]
    if (parent.traceId === span.traceId) return []

    return [{ span: span.name, problem: `It is in another trace than its parent ${parent.name}` }]
  })
}

const orphanMomentsIn = (taken: Snapshot) => {
  const spanIds = new Set(taken.spans.map((span) => span.spanId))

  return taken.moments.flatMap((moment) => {
    if (moment.traceId === "") return [{ moment: `${moment.kind} ${moment.name}`, problem: "It has no trace" }]
    if (spanIds.has(moment.spanId)) return []

    return [{ moment: `${moment.kind} ${moment.name}`, problem: "Its span was never recorded" }]
  })
}

const answeredBefore = (answer: Span, request: Span, earlier: ReadonlyArray<Span>): boolean => {
  if (answer.traceId !== request.traceId) return false
  if (answer.attributes["spar.store"] === request.attributes["spar.store"]) return false
  if ((answer.endedAt ?? Infinity) > request.startedAt) return false

  return earlier.some((other) => other.attributes["spar.store"] === answer.attributes["spar.store"])
}

const lateQueriesIn = (taken: Snapshot) => {
  const requests = taken.spans.filter(
    (span) => span.attributes["spar.kind"] === "data" && span.attributes["spar.action"] === "requested",
  )
  const answers = taken.spans.filter(
    (span) => span.attributes["spar.kind"] === "data" && span.attributes["spar.action"] === "loaded",
  )

  return requests.flatMap((request) => {
    if ((request.attributes["spar.query.after"] ?? "") !== "") return []

    const earlier = requests.filter((other) => other.traceId === request.traceId && other.startedAt < request.startedAt - 30)
    const waitedFor = answers.find((answer) => answeredBefore(answer, request, earlier))
    if (waitedFor === undefined) return []

    return [
      {
        query: request.attributes["spar.store"] ?? request.name,
        problem: `It names no input from another query, yet it started ${Math.round(request.startedAt - (earlier[0]?.startedAt ?? request.startedAt))} ms after ${earlier[0]?.attributes["spar.store"] ?? ""}, once ${waitedFor.attributes["spar.store"] ?? ""} had answered`,
      },
    ]
  })
}

const summaryOf = (taken: Snapshot) => ({
  stores: taken.stores.map((store) => ({ key: store.key, entries: store.log.length })),
  moments: taken.moments.length,
  spans: taken.spans.length,
  refused: taken.moments.filter((moment) => moment.kind === "refused").map((moment) => ({ name: moment.name, detail: moment.detail })),
  waited: taken.moments.filter((moment) => moment.kind === "waited").map((moment) => ({ name: moment.name, detail: moment.detail })),
  noticed: taken.moments.filter((moment) => moment.kind === "noticed").map((moment) => ({ name: moment.name, detail: moment.detail })),
  failedSpans: taken.spans.filter((span) => span.failed).map((span) => span.name),
  data: taken.spans
    .filter((span) => span.attributes["spar.kind"] === "data")
    .map((span) => ({
      name: span.name,
      traceId: span.traceId,
      startedAt: span.startedAt,
      endedAt: span.endedAt,
      attributes: span.attributes,
    })),
})

const examined = async (page: Page, browser: Browser, info: TestInfo) => {
  const taken = await snapshotOf(page).catch(() => null)
  if (taken === null) return

  const replay = await replayIn(browser, page.url(), taken).catch((cause: unknown) => [
    { store: "*", problem: `The replay could not run: ${String(cause)}` },
  ])

  await info.attach("spar", {
    contentType: "application/json",
    body: JSON.stringify({
      summary: summaryOf(taken),
      replay,
      unlogged: unloggedIn(taken),
      brokenTraces: brokenTracesIn(taken).slice(0, 20),
      orphanMoments: orphanMomentsIn(taken).slice(0, 20),
      lateQueries: lateQueriesIn(taken).slice(0, 20),
    }),
  })
}

export const test = base.extend<{ readonly watched: void }>({
  watched: [
    async ({ page, browser }, use, info) => {
      page.on("console", (message) => {
        const code = /SPAR_[A-Z_]+/.exec(message.text())?.[0]
        if (code !== undefined) {
          void info.attach("spar-report", { contentType: "text/plain", body: `${code} ${message.text().slice(0, 600)}` })
        }
        if (message.type() !== "error") return

        void info.attach("console", { contentType: "text/plain", body: `console: ${message.text().slice(0, 400)}` })
      })
      page.on("pageerror", (error) => {
        void info.attach("console", { contentType: "text/plain", body: `uncaught: ${error.message.slice(0, 400)}` })
      })
      await use()
      await examined(page, browser, info)
    },
    { auto: true },
  ],
})

export { expect }
