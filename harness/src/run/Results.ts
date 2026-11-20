import { SqliteClient } from "@effect/sql-sqlite-bun"
import { Context, Effect, Layer, Schema } from "effect"
import { SqlClient } from "effect/sql"
import * as Paths from "../Paths.ts"

export class ResultsError extends Schema.TaggedError<ResultsError, { readonly brand: unique symbol }>()("ResultsError", {
  message: Schema.String,
  cause: Schema.Defect(),
}) {}

export const Check = Schema.Struct({
  name: Schema.String,
  engine: Schema.String,
  status: Schema.Literals(["pass", "fail", "skip"]),
  detail: Schema.String,
})

export type Check = typeof Check.Type

export const TestRow = Schema.Struct({
  engine: Schema.String,
  file: Schema.String,
  title: Schema.String,
  status: Schema.String,
  millis: Schema.Finite,
  error: Schema.String,
})

export type TestRow = typeof TestRow.Type

export const Measure = Schema.Struct({ metric: Schema.String, value: Schema.Finite, unit: Schema.String })

export type Measure = typeof Measure.Type

export const AppResult = Schema.Struct({
  app: Schema.String,
  spec: Schema.String,
  model: Schema.String,
  modelId: Schema.String,
  framework: Schema.String,
  kind: Schema.String,
  title: Schema.String,
  mistake: Schema.String,
  mistakeTitle: Schema.String,
  tempts: Schema.String,
  features: Schema.String,
  attempts: Schema.Finite,
  built: Schema.Boolean,
  firstStage: Schema.String,
  firstCodes: Schema.String,
  firstOutput: Schema.String,
  costUsd: Schema.Finite,
  inputTokens: Schema.Finite,
  outputTokens: Schema.Finite,
  cacheReadTokens: Schema.Finite,
  cacheWriteTokens: Schema.Finite,
  generationMillis: Schema.Finite,
  sourceLines: Schema.Finite,
  sourceFiles: Schema.Finite,
  checks: Schema.Array(Check),
  tests: Schema.Array(TestRow),
  measures: Schema.Array(Measure),
  used: Schema.Array(Schema.String),
  madeOn: Schema.optionalKey(Schema.String),
  standing: Schema.optionalKey(Schema.String),
})

export type AppResult = typeof AppResult.Type

export const Run = Schema.Struct({
  id: Schema.String,
  startedAt: Schema.String,
  sparCommit: Schema.String,
  sparSubject: Schema.String,
  sparDate: Schema.String,
  millis: Schema.Finite,
  survivors: Schema.Finite,
  apps: Schema.Array(AppResult),
})

export type Run = typeof Run.Type

export const Point = Schema.Struct({
  sparCommit: Schema.String,
  sparDate: Schema.String,
  app: Schema.String,
  metric: Schema.String,
  value: Schema.Finite,
})

export type Point = typeof Point.Type

const decodePoints = Schema.decodeUnknownEffect(Schema.Array(Point))

export const Pinned = Schema.Struct({ app: Schema.String, madeOn: Schema.String, standing: Schema.String })

export type Pinned = typeof Pinned.Type

const decodePinned = Schema.decodeUnknownEffect(Schema.Array(Pinned))

const schema = [
  `create table if not exists runs (id text primary key, started_at text not null, spar_commit text not null, spar_subject text not null, spar_date text not null, millis real not null, survivors integer not null)`,
  `create table if not exists apps (run_id text not null, app text not null, spec text not null, model text not null, model_id text not null, framework text not null, kind text not null, mistake text not null, attempts integer not null, built integer not null, first_stage text not null, first_codes text not null, cost_usd real not null, input_tokens real not null, output_tokens real not null, cache_read_tokens real not null, cache_write_tokens real not null, generation_millis real not null, source_lines integer not null, source_files integer not null, features text not null, primary key (run_id, app))`,
  `create table if not exists checks (run_id text not null, app text not null, name text not null, engine text not null, status text not null, detail text not null)`,
  `create table if not exists tests (run_id text not null, app text not null, engine text not null, file text not null, title text not null, status text not null, millis real not null, error text not null)`,
  `create table if not exists measures (run_id text not null, app text not null, metric text not null, value real not null, unit text not null)`,
  `create table if not exists verdicts (run_id text not null, app text not null, spar_commit text not null, made_on text not null, standing text not null)`,
]

export class Results extends Context.Service<
  Results,
  {
    record(run: Run): Effect.Effect<void, ResultsError>
    readonly points: Effect.Effect<ReadonlyArray<Point>, ResultsError>
    readonly pinned: Effect.Effect<ReadonlyArray<Pinned>, ResultsError>
  }
>()("corpus/run/Results") {
  static readonly layerNoDeps = Layer.effect(
    Results,
    Effect.gen(function* () {
      const sql = yield* SqlClient.SqlClient

      yield* Effect.forEach(schema, (statement) => sql.unsafe(statement), { discard: true })

      const recordApp = Effect.fnUntraced(function* (runId: string, sparCommit: string, app: AppResult) {
        yield* sql`insert into verdicts ${sql.insert({
          run_id: runId,
          app: app.app,
          spar_commit: sparCommit,
          made_on: app.madeOn ?? "",
          standing: app.standing ?? "",
        })}`
        yield* sql`insert into apps ${sql.insert({
          run_id: runId,
          app: app.app,
          spec: app.spec,
          model: app.model,
          model_id: app.modelId,
          framework: app.framework,
          kind: app.kind,
          mistake: app.mistake,
          attempts: app.attempts,
          built: app.built ? 1 : 0,
          first_stage: app.firstStage,
          first_codes: app.firstCodes,
          cost_usd: app.costUsd,
          input_tokens: app.inputTokens,
          output_tokens: app.outputTokens,
          cache_read_tokens: app.cacheReadTokens,
          cache_write_tokens: app.cacheWriteTokens,
          generation_millis: app.generationMillis,
          source_lines: app.sourceLines,
          source_files: app.sourceFiles,
          features: app.features,
        })}`
        yield* Effect.forEach(
          app.checks,
          (check) => sql`insert into checks ${sql.insert({ run_id: runId, app: app.app, ...check })}`,
          { discard: true },
        )
        yield* Effect.forEach(
          app.tests,
          (test) => sql`insert into tests ${sql.insert({ run_id: runId, app: app.app, ...test })}`,
          { discard: true },
        )
        yield* Effect.forEach(
          app.measures,
          (measure) => sql`insert into measures ${sql.insert({ run_id: runId, app: app.app, ...measure })}`,
          { discard: true },
        )
      })

      const record = Effect.fn("Results.record")(
        function* (run: Run) {
          yield* sql.withTransaction(
            Effect.gen(function* () {
              yield* sql`insert into runs ${sql.insert({
                id: run.id,
                started_at: run.startedAt,
                spar_commit: run.sparCommit,
                spar_subject: run.sparSubject,
                spar_date: run.sparDate,
                millis: run.millis,
                survivors: run.survivors,
              })}`
              yield* Effect.forEach(run.apps, (app) => recordApp(run.id, run.sparCommit, app), { discard: true })
            }),
          )
        },
        Effect.mapError((cause) => new ResultsError({ message: String(cause), cause })),
      )

      const points = sql`
        select r.spar_commit as "sparCommit", r.spar_date as "sparDate", m.app as app, m.metric as metric, m.value as value
        from measures m
        join runs r on r.id = m.run_id
        where r.id in (select max(id) from runs group by spar_commit)
        order by r.spar_date, m.app
      `.pipe(
        Effect.flatMap(decodePoints),
        Effect.mapError((cause) => new ResultsError({ message: String(cause), cause })),
      )

      const pinned = sql`
        select v.app as app, v.made_on as "madeOn", v.standing as standing
        from verdicts v
        where v.spar_commit = v.made_on
          and v.run_id = (select max(w.run_id) from verdicts w where w.app = v.app and w.spar_commit = w.made_on)
      `.pipe(
        Effect.flatMap(decodePinned),
        Effect.mapError((cause) => new ResultsError({ message: String(cause), cause })),
      )

      return Results.of({ record, points, pinned })
    }),
  )

  static readonly layer = Results.layerNoDeps.pipe(
    Layer.provide(SqliteClient.layer({ filename: `${Paths.results}/corpus.sqlite` })),
  )
}
