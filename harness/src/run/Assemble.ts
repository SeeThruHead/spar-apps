import { Option } from "effect"
import type { Entry } from "../Corpus.ts"
import * as Json from "../Json.ts"
import type { Outcome } from "./Report.ts"
import type { AppResult, Check, Measure } from "./Results.ts"

const sum = (values: ReadonlyArray<number>): number => values.reduce((total, value) => total + value, 0)

const passed = (outcome: Outcome): boolean => outcome.status === "passed" || outcome.status === "flaky"

const suiteCheck = (name: string, engine: string, outcomes: ReadonlyArray<Outcome>): ReadonlyArray<Check> => {
  if (outcomes.length === 0) return []

  const failed = outcomes.filter((outcome) => !passed(outcome))
  const flaky = outcomes.filter((outcome) => outcome.status === "flaky")

  return [
    {
      name,
      engine,
      status: failed.length === 0 ? "pass" : "fail",
      detail: Json.text({
        total: outcomes.length,
        failed: failed.map((outcome) => outcome.title),
        flaky: flaky.map((outcome) => outcome.title),
      }),
    },
  ]
}

const findingCheck = (name: string, findings: ReadonlyArray<unknown>, examinedTests: number): Check => ({
  name,
  engine: "chromium",
  status: findings.length === 0 ? "pass" : "fail",
  detail: Json.text({ tests: examinedTests, findings: findings.slice(0, 12) }),
})

const invariantChecks = (outcomes: ReadonlyArray<Outcome>): ReadonlyArray<Check> => {
  const examined = outcomes
    .filter((outcome) => outcome.engine === "verify")
    .flatMap((outcome) =>
      Option.toArray(outcome.examined).map((found) => ({ test: outcome.title, found })),
    )
  if (examined.length === 0) return []

  const tagged = <A>(pick: (found: (typeof examined)[number]["found"]) => ReadonlyArray<A>) =>
    examined.flatMap((one) => pick(one.found).map((finding) => ({ test: one.test, ...finding })))

  return [
    findingCheck("replay gives the same state", tagged((found) => found.replay), examined.length),
    findingCheck("every store change is in the log", tagged((found) => found.unlogged), examined.length),
    findingCheck("every span joins its trace", tagged((found) => found.brokenTraces), examined.length),
    findingCheck("every logged moment has its span", tagged((found) => found.orphanMoments), examined.length),
    findingCheck("no avoidable waterfall", tagged((found) => found.lateQueries), examined.length),
    {
      name: "refusals seen",
      engine: "chromium",
      status: "pass",
      detail: Json.text({ findings: tagged((found) => found.summary.refused).slice(0, 12) }),
    },
    {
      name: "component waits seen",
      engine: "chromium",
      status: tagged((found) => found.summary.waited).length === 0 ? "pass" : "fail",
      detail: Json.text({ findings: tagged((found) => found.summary.waited).slice(0, 12) }),
    },
  ]
}

const reportChecks = (outcomes: ReadonlyArray<Outcome>): ReadonlyArray<Check> => {
  const reports = outcomes
    .filter((outcome) => outcome.engine !== "perf")
    .flatMap((outcome) => outcome.reports.map((text) => ({ test: outcome.title, engine: outcome.engine, text: text.slice(0, 400) })))
  const codes = [...new Set(reports.map((report) => report.text.split(" ")[0] ?? ""))]

  return [
    {
      name: "no run-time reports from Spar",
      engine: "",
      status: reports.length === 0 ? "pass" : "fail",
      detail: Json.text({ failed: codes, findings: reports.slice(0, 8) }),
    },
  ]
}

const consoleChecks = (outcomes: ReadonlyArray<Outcome>): ReadonlyArray<Check> =>
  ["chromium", "firefox", "webkit"].flatMap((engine) => {
    const mine = outcomes.filter((outcome) => outcome.engine === engine)
    if (mine.length === 0) return []

    const problems = mine.flatMap((outcome) => outcome.console.map((text) => ({ test: outcome.title, text })))

    return [
      {
        name: "no console errors",
        engine,
        status: problems.length === 0 ? "pass" : "fail",
        detail: Json.text({ findings: problems.slice(0, 8) }),
      } satisfies Check,
    ]
  })

const labelOf = (model: string, variant: string): string => {
  if (variant === "react") return `${model}, in React`
  if (variant === "forced") return `${model}, told to make the mistake`

  return model
}

export const appResult = (
  entry: Entry,
  outcomes: ReadonlyArray<Outcome>,
  measures: ReadonlyArray<Measure>,
  used: ReadonlyArray<string>,
): AppResult => {
  const first = entry.generation.attempts[0]
  const spent = entry.generation.attempts.flatMap((attempt) => (attempt.spent === null ? [] : [attempt.spent]))
  const engines = ["chromium", "firefox", "webkit"]

  return {
    app: entry.app,
    spec: entry.generation.spec,
    model: labelOf(entry.generation.model, entry.generation.variant ?? "spar"),
    modelId: spent[0]?.modelId ?? "",
    framework: entry.generation.framework,
    kind: entry.meta.kind,
    title: entry.meta.title,
    mistake: entry.meta.mistake ?? "",
    mistakeTitle: entry.meta.mistakeTitle ?? "",
    tempts: entry.meta.tempts ?? "",
    features: Json.text(entry.meta.features),
    attempts: entry.generation.attempts.length,
    built: entry.built,
    firstStage: first?.built.stage ?? "",
    firstCodes: (first?.built.codes ?? []).join(" "),
    firstOutput: first?.built.output.slice(0, 3000) ?? "",
    costUsd: sum(spent.map((one) => one.costUsd)),
    inputTokens: sum(spent.map((one) => one.inputTokens)),
    outputTokens: sum(spent.map((one) => one.outputTokens)),
    cacheReadTokens: sum(spent.map((one) => one.cacheReadTokens)),
    cacheWriteTokens: sum(spent.map((one) => one.cacheWriteTokens)),
    generationMillis: sum(spent.map((one) => one.millis)),
    sourceLines: entry.sourceLines,
    sourceFiles: entry.sourceFiles,
    checks: [
      { name: "builds", engine: "", status: entry.built ? "pass" : "fail", detail: Json.text({ attempts: entry.generation.attempts.length }) },
      ...engines.flatMap((engine) =>
        suiteCheck("does what the spec says", engine, outcomes.filter((outcome) => outcome.engine === engine && outcome.file === "e2e.spec.ts")),
      ),
      ...suiteCheck("server render equals client render", "chromium", outcomes.filter((outcome) => outcome.engine === "ssr")),
      ...engines.flatMap((engine) =>
        suiteCheck("avoids the mistake", engine, outcomes.filter((outcome) => outcome.engine === engine && outcome.file === "mistake.spec.ts")),
      ),
      ...invariantChecks(outcomes),
      ...consoleChecks(outcomes),
      ...reportChecks(outcomes),
    ],
    tests: outcomes
      .filter((outcome) => outcome.engine !== "perf")
      .map((outcome) => ({
        engine: outcome.engine,
        file: outcome.file,
        title: outcome.title,
        status: outcome.status,
        millis: outcome.millis,
        error: outcome.error,
      })),
    measures,
    used,
    madeOn: entry.generation.sparCommit,
    standing: "",
  }
}
