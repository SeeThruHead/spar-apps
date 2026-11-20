import { Option, Schema } from "effect"

const Attachment = Schema.Struct({
  name: Schema.String,
  body: Schema.optional(Schema.String),
})

const Result = Schema.Struct({
  status: Schema.String,
  duration: Schema.Finite,
  retry: Schema.Finite,
  error: Schema.optional(Schema.Struct({ message: Schema.optional(Schema.String) })),
  attachments: Schema.Array(Attachment),
})

const Test = Schema.Struct({
  projectName: Schema.String,
  status: Schema.String,
  results: Schema.Array(Result),
})

const Spec = Schema.Struct({
  title: Schema.String,
  file: Schema.String,
  tests: Schema.Array(Test),
})

type Suite = {
  readonly specs?: ReadonlyArray<typeof Spec.Type> | undefined
  readonly suites?: ReadonlyArray<Suite> | undefined
}

const Suite: Schema.Codec<Suite> = Schema.Struct({
  specs: Schema.optional(Schema.Array(Spec)),
  suites: Schema.optional(Schema.Array(Schema.suspend((): Schema.Codec<Suite> => Suite))),
})

export const Report = Schema.Struct({
  suites: Schema.Array(Suite),
  errors: Schema.optional(Schema.Array(Schema.Struct({ message: Schema.optional(Schema.String) }))),
})

export type Report = typeof Report.Type

const SparFinding = Schema.Record(Schema.String, Schema.Unknown)

export const Examined = Schema.Struct({
  summary: Schema.Struct({
    stores: Schema.Array(Schema.Struct({ key: Schema.String, entries: Schema.Finite })),
    moments: Schema.Finite,
    spans: Schema.Finite,
    refused: Schema.Array(SparFinding),
    waited: Schema.Array(SparFinding),
    noticed: Schema.optionalKey(Schema.Array(SparFinding)),
    failedSpans: Schema.Array(Schema.String),
    data: Schema.Array(SparFinding),
  }),
  replay: Schema.Array(SparFinding),
  unlogged: Schema.Array(SparFinding),
  brokenTraces: Schema.Array(SparFinding),
  orphanMoments: Schema.Array(SparFinding),
  lateQueries: Schema.Array(SparFinding),
})

export type Examined = typeof Examined.Type

export type Outcome = {
  readonly app: string
  readonly engine: string
  readonly file: string
  readonly title: string
  readonly status: "passed" | "failed" | "flaky" | "skipped"
  readonly millis: number
  readonly error: string
  readonly console: ReadonlyArray<string>
  readonly perf: string
  readonly reports: ReadonlyArray<string>
  readonly examined: Option.Option<Examined>
}

const statusOf = (status: string): Outcome["status"] => {
  if (status === "expected") return "passed"
  if (status === "flaky") return "flaky"
  if (status === "skipped") return "skipped"

  return "failed"
}

const specsIn = (suite: Suite): ReadonlyArray<typeof Spec.Type> => [
  ...(suite.specs ?? []),
  ...(suite.suites ?? []).flatMap(specsIn),
]

const decodeText = (body: string | undefined): string => (body === undefined ? "" : atob(body))

const decodeExamined = Schema.decodeUnknownOption(Schema.fromJsonString(Examined))

const plain = (text: string): string => text.replace(new RegExp(`${String.fromCharCode(27)}\\[[0-9;]*m`, "g"), "")

export const outcomesOf = (report: Report): ReadonlyArray<Outcome> =>
  report.suites.flatMap(specsIn).flatMap((spec) =>
    spec.tests.map((test) => {
      const last = test.results.at(-1)
      const attachments = last?.attachments ?? []
      const named = (name: string) => decodeText(attachments.find((attachment) => attachment.name === name)?.body)
      const [app = "", engine = ""] = test.projectName.split(":")

      return {
        app,
        engine,
        file: spec.file.split("/").at(-1) ?? spec.file,
        title: spec.title,
        status: statusOf(test.status),
        millis: last?.duration ?? 0,
        error: plain(test.results.find((result) => result.error !== undefined)?.error?.message ?? "").slice(0, 1500),
        console: attachments
          .filter((attachment) => attachment.name === "console")
          .map((attachment) => decodeText(attachment.body)),
        perf: named("perf"),
        reports: attachments
          .filter((attachment) => attachment.name === "spar-report")
          .map((attachment) => decodeText(attachment.body)),
        examined: decodeExamined(named("spar")),
      }
    }),
  )
