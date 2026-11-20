import type { AppResult, Check } from "./Results.ts"

export type Standing =
  | "passes"
  | "breaks an invariant"
  | "fails its spec"
  | "does not build"
  | "made on an older API"
  | "not run"

type Judged = Pick<AppResult, "built" | "checks" | "madeOn">

export const checksNamed = (app: Pick<AppResult, "checks">, name: string): ReadonlyArray<Check> =>
  app.checks.filter((check) => check.name === name)

export const allPass = (checks: ReadonlyArray<Check>): boolean =>
  checks.length > 0 && checks.every((check) => check.status === "pass")

export const invariantNames = [
  "replay gives the same state",
  "every store change is in the log",
  "every span joins its trace",
  "every logged moment has its span",
  "no avoidable waterfall",
  "component waits seen",
  "no run-time reports from Spar",
  "no console errors",
  "server render equals client render",
]

const brokeByNewerApi = (app: Judged, sparCommit: string): boolean => {
  const madeOn = app.madeOn ?? ""
  if (madeOn === "") return false
  if (madeOn === sparCommit) return false

  return checksNamed(app, "builds against this Spar commit").some((check) => check.status === "fail")
}

export const standingOf = (app: Judged, sparCommit: string): Standing => {
  if (brokeByNewerApi(app, sparCommit)) return "made on an older API"
  if (!app.built) return "does not build"

  const spec = checksNamed(app, "does what the spec says")
  if (spec.length === 0) return "not run"
  if (!allPass(spec)) return "fails its spec"
  if (invariantNames.some((name) => checksNamed(app, name).some((check) => check.status === "fail")))
    return "breaks an invariant"

  return "passes"
}
