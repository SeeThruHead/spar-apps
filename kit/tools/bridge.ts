import { Effect, Layer, Schema, Stream } from "effect"
import { Store } from "spar"
import * as Devtools from "spar/devtools"
import * as Spans from "spar/devtools/spans"

const storeShown = (store: Store.Inspected) =>
  Effect.all({
    key: Effect.succeed(store.key),
    base: Effect.succeed(store.base),
    state: store.encoded,
    log: store.log.get,
  })

const snapshot = Effect.gen(function* () {
  const registry = yield* Devtools.Registry
  const spans = yield* Spans.SpanBuffer

  return {
    stores: yield* Effect.flatMap(registry.stores.get, Effect.forEach(storeShown)),
    moments: yield* registry.moments.get,
    ui: registry.uiState(),
    spans: spans.recent(),
  }
})

const Logs = Schema.Record(Schema.String, Store.Entries)

const replayed = (store: Store.Inspected, entries: typeof Store.Entries.Type) =>
  Effect.gen(function* () {
    yield* store.load(entries)

    return { key: store.key, state: yield* store.encoded }
  }).pipe(Effect.catch((cause) => Effect.succeed({ key: store.key, failed: String(cause) })))

const replay = Effect.fnUntraced(function* (given: unknown) {
  const registry = yield* Devtools.Registry
  const logs = yield* Schema.decodeUnknownEffect(Logs)(given)
  const stores = yield* registry.stores.get

  return yield* Effect.forEach(stores, (store) => replayed(store, logs[store.key] ?? []))
})

const glance = Effect.gen(function* () {
  const registry = yield* Devtools.Registry
  const spans = (yield* Spans.SpanBuffer).recent()
  const moments = yield* registry.moments.get
  const known = new Set(spans.map((span) => span.spanId))
  const logs = yield* Effect.flatMap(
    registry.stores.get,
    Effect.forEach((store) => store.log.get),
  )

  return {
    moments: moments.length,
    lastSeq: moments.at(-1)?.seq ?? 0,
    refused: moments.filter((moment) => moment.kind === "refused").length,
    entries: logs.reduce((total, log) => total + log.length, 0),
    momentsWithoutSpan: moments.filter((moment) => !known.has(moment.spanId)).length,
    spansWithoutParent:
      spans.length >= 20_000
        ? 0
        : spans.filter((span) => span.parentSpanId !== null && !known.has(span.parentSpanId)).length,
  }
})

const glanced = Effect.gen(function* () {
  const registry = yield* Devtools.Registry

  yield* Stream.runForEach(registry.moments.changes, () =>
    Effect.flatMap(glance, (seen) => Effect.sync(() => Reflect.set(globalThis, "__corpusNow", seen))),
  )
})

const installed = Effect.gen(function* () {
  const context = yield* Effect.context<Devtools.Registry | Spans.SpanBuffer>()
  const run = Effect.runPromiseWith(context)

  yield* Effect.forkScoped(glanced)

  yield* Effect.sync(() =>
    Reflect.set(globalThis, "__corpus", {
      snapshot: () => run(snapshot),
      replay: (logs: unknown) => run(Effect.orDie(replay(logs))),
    }),
  )
})

export const observed = Layer.merge(Devtools.layer, Spans.layer({ keep: 20_000 }))

export const layer = Layer.provideMerge(Layer.effectDiscard(installed), observed)
