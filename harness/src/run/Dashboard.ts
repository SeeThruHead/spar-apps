import { Array, Option, Schema } from "effect"
import * as Json from "../Json.ts"
import type { AppResult, Check, Point, Run } from "./Results.ts"

export const Triaged = Schema.Struct({
  spec: Schema.String,
  model: Schema.optional(Schema.String),
  test: Schema.String,
  cause: Schema.Literals(["spar", "spar docs", "app", "test", "harness"]),
  note: Schema.String,
  ticket: Schema.optional(Schema.String),
})

export type Triaged = typeof Triaged.Type

export const GalleryRow = Schema.Struct({
  mistake: Schema.String,
  spec: Schema.String,
  spar: Schema.Literals(["refused", "caught", "missed"]),
  sparHow: Schema.String,
  react: Schema.String,
  solid: Schema.String,
  foldkit: Schema.String,
})

export type GalleryRow = typeof GalleryRow.Type

const escape = (text: string): string =>
  text.replaceAll("&", "&amp;").replaceAll("<", "&lt;").replaceAll(">", "&gt;").replaceAll('"', "&quot;")

const printable = (text: string): string => text.replace(/[^\x20-\x7e\n]/gu, "\u00b7")

const badge = (kind: "good" | "bad" | "plain", text: string): string => {
  const classes = { good: "status accepted", bad: "status failed", plain: "status" }

  return `<span class="${classes[kind]}">${escape(text)}</span>`
}

const table = (head: ReadonlyArray<string>, rows: ReadonlyArray<ReadonlyArray<string>>): string =>
  `<div class="wide"><table><thead><tr>${head.map((cell) => `<th>${cell}</th>`).join("")}</tr></thead><tbody>${rows
    .map((row) => `<tr>${row.map((cell) => `<td>${cell}</td>`).join("")}</tr>`)
    .join("")}</tbody></table></div>`

const money = (value: number): string => `$${value.toFixed(2)}`

const kilobytes = (bytes: number): string => `${(bytes / 1024).toFixed(1)} KB`

const mean = (values: ReadonlyArray<number>): number =>
  values.length === 0 ? 0 : values.reduce((total, value) => total + value, 0) / values.length

const share = (part: number, whole: number): string => (whole === 0 ? "0 of 0" : `${part} of ${whole}`)

const checksNamed = (app: AppResult, name: string): ReadonlyArray<Check> =>
  app.checks.filter((check) => check.name === name)

const allPass = (checks: ReadonlyArray<Check>): boolean =>
  checks.length > 0 && checks.every((check) => check.status === "pass")

const propertyNames = [
  "focusIsNeverLostToARemovedElement",
  "whatWasTypedIsNotLostByWaiting",
  "everyChangeOnScreenIsInTheLog",
  "aRefusedCommandIsVisible",
  "everyLoggedMomentHasItsSpan",
  "everySpanJoinsItsTrace",
  "noConsoleErrors",
  "noUncaughtExceptions",
  "noUnhandledPromiseRejections",
].map((name) => `property: ${name}`)

const invariantNames = [
  "replay gives the same state",
  "every store change is in the log",
  "every span joins its trace",
  "every logged moment has its span",
  "no avoidable waterfall",
  "component waits seen",
  "no run-time reports from Spar",
  "no console errors",
]

export type Standing = "passes" | "breaks an invariant" | "fails its spec" | "does not build" | "not run"

export const standingOf = (app: AppResult): Standing => {
  if (!app.built) return "does not build"

  const spec = checksNamed(app, "does what the spec says")
  if (spec.length === 0) return "not run"
  if (!allPass(spec)) return "fails its spec"
  if (invariantNames.some((name) => checksNamed(app, name).some((check) => check.status === "fail")))
    return "breaks an invariant"

  return "passes"
}

const toneOf = (standing: Standing): "good" | "bad" | "plain" => {
  if (standing === "passes") return "good"
  if (standing === "not run") return "plain"

  return "bad"
}

const natural = (app: AppResult): boolean => !app.model.includes(",")

const avoidedIfTempted = (app: AppResult): boolean => {
  const checks = checksNamed(app, "avoids the mistake")
  if (checks.length === 0) return true

  return allPass(checks)
}

const firstTry = (app: AppResult): boolean => {
  if (app.attempts !== 1) return false
  if (standingOf(app) !== "passes") return false

  return avoidedIfTempted(app)
}

const standingBadge = (app: AppResult): string => {
  const standing = standingOf(app)
  const tries = app.attempts === 1 ? "1 attempt" : `${app.attempts} attempts`

  return `${badge(toneOf(standing), standing)}<br><span class="where">${tries}</span>`
}

const metric = (app: AppResult, name: string): Option.Option<number> =>
  Option.map(
    Array.findFirst(app.measures, (measure) => measure.metric === name),
    (measure) => measure.value,
  )

const shown = (value: Option.Option<number>, format: (value: number) => string): string =>
  Option.match(value, { onNone: () => "", onSome: format })

const megabytes = (bytes: number): string => `${(bytes / 1024 / 1024).toFixed(1)} MB`

const budgeted = (app: AppResult, name: string, format: (value: number) => string): string => {
  const over = app.checks.some((check) => check.name === `within budget: ${name}` && check.status === "fail")

  return `${shown(metric(app, name), format)}${over ? ` ${badge("bad", "over")}` : ""}`
}

const mistakeCell = (app: AppResult | undefined): string => {
  if (app === undefined) return ""
  if (!app.built) return badge("plain", "did not build")

  const checks = checksNamed(app, "avoids the mistake")
  if (checks.length === 0) return badge("plain", "not run")

  return allPass(checks) ? badge("good", "avoided") : badge("bad", "made")
}

const Detail = Schema.fromJsonString(
  Schema.Struct({
    failed: Schema.optionalKey(Schema.Array(Schema.String)),
    findings: Schema.optionalKey(Schema.Array(Schema.Unknown)),
  }),
)

const detailOf = (check: Check): typeof Detail.Type =>
  Option.getOrElse(Schema.decodeOption(Detail)(check.detail), () => ({}))

const line = (points: ReadonlyArray<{ readonly label: string; readonly value: number }>, unit: string): string => {
  if (points.length === 0) return ""

  const width = 640
  const height = 150
  const top = Math.max(...points.map((point) => point.value)) * 1.15 || 1
  const x = (index: number) => 50 + (points.length === 1 ? 0 : (index * (width - 80)) / (points.length - 1))
  const y = (value: number) => height - 28 - (value / top) * (height - 50)
  const path = points.map((point, index) => `${index === 0 ? "M" : "L"}${x(index).toFixed(1)},${y(point.value).toFixed(1)}`).join(" ")

  return `<svg viewBox="0 0 ${width} ${height}" role="img" aria-label="Line chart, ${unit} by Spar commit" class="chart">
<line x1="50" y1="${height - 28}" x2="${width - 20}" y2="${height - 28}" class="axis"/>
<path d="${path}" class="series"/>
${points
  .map(
    (point, index) =>
      `<circle cx="${x(index).toFixed(1)}" cy="${y(point.value).toFixed(1)}" r="3.5" class="dot"/><text x="${x(index).toFixed(1)}" y="${(y(point.value) - 9).toFixed(1)}" class="value">${point.value.toFixed(1)} ${unit}</text><text x="${x(index).toFixed(1)}" y="${height - 10}" class="tick">${escape(point.label)}</text>`,
  )
  .join("")}
</svg>`
}

const history = (points: ReadonlyArray<Point>, name: string, scale: number, unit: string): string => {
  const mine = points.filter((point) => point.metric === name && !point.app.endsWith("-react"))
  const commits = Array.dedupe(mine.map((point) => point.sparCommit))

  return line(
    commits.map((commit) => ({
      label: commit,
      value: mean(mine.filter((point) => point.sparCommit === commit).map((point) => point.value)) / scale,
    })),
    unit,
  )
}

const extraStyle = `
main { max-width: 1180px; }
.wide { overflow-x: auto; }
.status.failed { border-color: var(--error-700); color: var(--error-700); background: var(--error-50); }
td .where { white-space: nowrap; }
details { margin: 6px 0; }
details summary { cursor: pointer; font-weight: 600; }
pre.err { white-space: pre-wrap; font-size: 12px; max-height: 260px; }
.chart { width: 100%; max-width: 680px; height: auto; display: block; margin: 8px 0 16px; }
.chart .axis { stroke: var(--gray-500); stroke-width: 1; }
.chart .series { fill: none; stroke: var(--brand-500); stroke-width: 2; }
.chart .dot { fill: var(--brand-700); }
.chart .value { font-size: 13px; fill: var(--gray-900); text-anchor: middle; }
.chart .tick { font-size: 13px; fill: var(--gray-700); text-anchor: middle; }
.names code { margin: 0 4px 4px 0; display: inline-block; }
`

type Given = {
  readonly run: Run
  readonly points: ReadonlyArray<Point>
  readonly surface: ReadonlyArray<string>
  readonly triage: ReadonlyArray<Triaged>
  readonly stylesheet: string
  readonly budgets: Readonly<Record<string, number>>
  readonly gallery: ReadonlyArray<GalleryRow>
}

export const render = ({ run, points, surface, triage, stylesheet, budgets, gallery }: Given): string => {
  const apps = run.apps
  const specs = Array.dedupe(apps.map((app) => app.spec))
  const models = Array.dedupe(apps.map((app) => app.model))
  const appOf = (spec: string, model: string) => apps.find((app) => app.spec === spec && app.model === model)
  const titleOf = (spec: string) => apps.find((app) => app.spec === spec)?.title ?? spec
  const count = (standing: Standing) => apps.filter((app) => standingOf(app) === standing).length
  const problems = specs.filter((spec) => apps.some((app) => app.spec === spec && app.kind === "problem"))
  const tempted = apps.filter(
    (app) => natural(app) && app.kind === "problem" && app.built && checksNamed(app, "avoids the mistake").length > 0,
  )
  const avoided = tempted.filter((app) => allPass(checksNamed(app, "avoids the mistake")))
  const used = Array.dedupe(apps.flatMap((app) => app.used))
  const unused = surface.filter((name) => !used.includes(name))
  const failedTests = apps.flatMap((app) =>
    app.tests
      .filter((test) => test.status === "failed" && test.engine !== "verify")
      .map((test) => ({ app, test })),
  )
  const failureGroups = Array.dedupe(failedTests.map(({ app, test }) => `${app.spec}\u0000${test.file}\u0000${test.title}`))
  const triageOf = (spec: string, title: string, model: string) =>
    triage.find((one) => one.spec === spec && one.test === title && (one.model === undefined || one.model === model))
  const buildFailures = apps.filter((app) => app.firstStage !== "passed" && app.firstStage !== "")

  return `<!doctype html>
<html lang="en">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<title>Spar app corpus</title>
<style>
${stylesheet}
</style>
<style>${extraStyle}</style>
</head>
<body>
<main>
<h1>Spar app corpus: results</h1>
<div class="meta"><span><b>Spar commit</b> ${escape(run.sparCommit)} (${escape(run.sparSubject.slice(0, 90))})</span><span><b>Run</b> ${escape(run.startedAt.slice(0, 16).replace("T", " "))} UTC, ${(run.millis / 60000).toFixed(1)} min</span><span><b>Apps</b> ${apps.length} from ${specs.length} specs</span><span><b>Processes left running</b> ${run.survivors}</span></div>
<nav class="toc"><a href="#status">Apps by status</a><a href="#models">Models</a><a href="#mistakes">Mistakes</a><a href="#failures">Failures by cause</a><a href="#invariants">Spar's invariants</a><a href="#perf">Performance</a><a href="#coverage">Coverage</a><a href="#apps">Each app</a></nav>
<div class="summary"><p><b>${count("passes")}</b> of ${apps.length} apps build, do what their spec says in every browser run, and keep Spar's invariants. ${count("fails its spec")} fail part of their spec, ${count("breaks an invariant")} break an invariant, ${count("does not build")} do not build. ${share(apps.filter(firstTry).length, apps.length)} were right on the first attempt. Of the ${tempted.length} apps a model wrote on Spar from a spec that tempts a known mistake, ${avoided.length} avoided it without being told.</p></div>

<section id="status">
<h2>Apps by status</h2>
<p>Each app was written by a model that was given only Spar's LLMS.md and the spec. An attempt is one model call; a second or third attempt happens only when the app did not build, and the model is shown the build errors. Tests are never shown to the model.</p>
${table(
  ["Spec", "Kind", ...models.map(escape)],
  specs.map((spec) => [
    `<a href="#spec-${escape(spec)}">${escape(titleOf(spec))}</a>`,
    escape(apps.find((app) => app.spec === spec)?.kind === "problem" ? "tempts a mistake" : "good"),
    ...models.map((model) => Option.match(Option.fromNullishOr(appOf(spec, model)), { onNone: () => "", onSome: standingBadge })),
  ]),
)}
</section>

<section id="models">
<h2>Models: quality against cost</h2>
${table(
  ["Model", "Built", "Built on attempt 1", "Passes everything", "Right first try", "Mean cost per app", "Mean output tokens", "Mean time writing", "Total cost"],
  models.map((model) => {
    const mine = apps.filter((app) => app.model === model)

    return [
      `${escape(model)}<br><span class="where">${escape(mine[0]?.modelId ?? "")}</span>`,
      share(mine.filter((app) => app.built).length, mine.length),
      share(mine.filter((app) => app.built && app.attempts === 1).length, mine.length),
      share(mine.filter((app) => standingOf(app) === "passes").length, mine.length),
      share(mine.filter(firstTry).length, mine.length),
      money(mean(mine.map((app) => app.costUsd))),
      Math.round(mean(mine.map((app) => app.outputTokens))).toLocaleString("en"),
      `${(mean(mine.map((app) => app.generationMillis)) / 60000).toFixed(1)} min`,
      money(mine.reduce((total, app) => total + app.costUsd, 0)),
    ]
  }),
)}
<p class="where">Cost is what claude -p reported at list prices. Most input tokens are LLMS.md read from the prompt cache.</p>
</section>

<section id="mistakes">
<h2>Mistakes the specs tempt</h2>
<p>These specs describe the app in a way that leads to a known front-end mistake, and do not mention the mistake. A separate hidden test detects it. "Avoided" means the model, with only LLMS.md, wrote the app so that the mistake does not happen.</p>
${table(
  ["Mistake", "How the spec tempts it", ...models.map(escape)],
  problems.map((spec) => {
    const any = apps.find((app) => app.spec === spec)

    return [
      `<b>${escape(any?.mistakeTitle ?? "")}</b><br><span class="where">${escape(titleOf(spec))}</span>`,
      escape(any?.tempts ?? ""),
      ...models.map((model) => mistakeCell(appOf(spec, model))),
    ]
  }),
)}
<h3>When a model is told to make the mistake</h3>
<p>Each problem spec was also written by Sonnet with the instruction to make the mistake on purpose, to see what Spar does when the mistake is written anyway: refuse it (types, build rule, lint), catch it (runtime, log, trace), or miss it.</p>
${table(
  ["Mistake", "Spar", "How", "React with TanStack Query", "Solid 2.0", "FoldKit"],
  gallery.map((row) => [
    `<b>${escape(apps.find((app) => app.mistake === row.mistake)?.mistakeTitle ?? row.mistake)}</b>`,
    badge(row.spar === "missed" ? "bad" : "good", row.spar),
    escape(row.sparHow),
    escape(row.react),
    escape(row.solid),
    escape(row.foldkit),
  ]),
)}
<h3>What Spar refused at build time on the first attempt</h3>
${
  buildFailures.length === 0
    ? "<p>Every app built on its first attempt.</p>"
    : table(
        ["App", "Failing step", "Codes", "First lines"],
        buildFailures.map((app) => [
          escape(app.app),
          escape(app.firstStage),
          escape(app.firstCodes),
          `<details><summary>output</summary><pre class="err"><code>${escape(app.firstOutput.slice(0, 1800))}</code></pre></details>`,
        ]),
      )
}
</section>

<section id="failures">
<h2>Failures by cause</h2>
${
  failureGroups.length === 0
    ? "<p>No test failed.</p>"
    : table(
        ["Spec", "Test", "Fails in", "Cause", "First error"],
        failureGroups.map((key) => {
          const [spec = "", file = "", title = ""] = key.split("\u0000")
          const members = failedTests.filter(({ app, test }) => app.spec === spec && test.file === file && test.title === title)
          const where = Array.dedupe(members.map(({ app, test }) => `${app.model} ${test.engine}`))
          const found = triageOf(spec, title, members[0]?.app.model ?? "")

          return [
            escape(titleOf(spec)),
            `${escape(title)}<br><span class="where">${escape(file)}</span>`,
            escape(where.join(", ")),
            found === undefined ? badge("plain", "not triaged") : `${badge(found.cause.startsWith("spar") ? "bad" : "plain", found.cause)}<br>${escape(found.note)}${found.ticket === undefined ? "" : `<br><span class="where">${escape(found.ticket)}</span>`}`,
            `<details><summary>error</summary><pre class="err"><code>${escape(members[0]?.test.error.slice(0, 900) ?? "")}</code></pre></details>`,
          ]
        }),
      )
}
</section>

<section id="invariants">
<h2>Spar's invariants</h2>
<p>Every end-to-end test also runs against a build with recording on. After each test the harness reads Spar's stores, log and spans from the page and checks them. Replay opens a fresh page, loads each store's log into it and compares the state.</p>
${table(
  ["Invariant", "Apps that keep it", "Apps that break it", "Example"],
  invariantNames.map((name) => {
    const judged = apps.filter((app) => checksNamed(app, name).length > 0)
    const broken = judged.filter((app) => checksNamed(app, name).some((check) => check.status === "fail"))
    const example = broken.flatMap((app) => checksNamed(app, name).flatMap((check) => detailOf(check).findings ?? []))[0]

    return [
      escape(name),
      String(judged.length - broken.length),
      broken.length === 0 ? "0" : `${broken.length}<br><span class="where">${escape(broken.map((app) => app.app).join(", "))}</span>`,
      example === undefined ? "" : `<details><summary>finding</summary><pre class="err"><code>${escape(Json.text(example).slice(0, 900))}</code></pre></details>`,
    ]
  }),
)}
<h3>Properties checked while exploring at random</h3>
<p>Bombadil drives each app with random clicks, typing and keys and checks these after every action. A violation here is a lead to read, not a verdict: the property may be too strict for what the app is meant to do.</p>
${table(
  ["Property", "Apps that keep it", "Apps that break it", "Example"],
  propertyNames.map((name) => {
    const judged = apps.filter((app) => checksNamed(app, name).length > 0)
    const broken = judged.filter((app) => checksNamed(app, name).some((check) => check.status === "fail"))
    const example = broken.flatMap((app) => checksNamed(app, name).flatMap((check) => detailOf(check).findings ?? []))[0]

    return [
      escape(name.replace("property: ", "")),
      String(judged.length - broken.length),
      broken.length === 0 ? "0" : `${broken.length}<br><span class="where">${escape(broken.map((app) => app.app).join(", "))}</span>`,
      example === undefined ? "" : `<details><summary>finding</summary><pre class="err"><code>${escape(printable((typeof example === "string" ? example : Json.text(example)).slice(0, 1300)))}</code></pre></details>`,
    ]
  }),
)}
</section>

<section id="perf">
<h2>Performance in the real apps</h2>
<p>Measured in headless Chromium against each app's production build: the median of five loads. One point per Spar commit; the mean over the Spar apps (the React apps do not change with Spar).</p>
<h3>Script size, gzipped</h3>
${history(points, "scriptGzipBytes", 1024, "KB")}
<h3>First contentful paint</h3>
${history(points, "firstContentfulPaintMs", 1, "ms")}
<h3>Heap after load</h3>
${history(points, "heapBytesAfterLoad", 1024 * 1024, "MB")}
<h3>Heap growth over 200 actions</h3>
${history(points, "heapGrowthBytesOver200Actions", 1024 * 1024, "MB")}
<p>Budgets: ${Object.entries(budgets)
    .map(([name, value]) => `${escape(name)} ${value.toLocaleString("en")}`)
    .join(", ")}. A cell marked "over" is past its budget.</p>
${table(
  ["App", "Script gzipped", "First contentful paint", "Heap after load", "Heap growth over 200 actions", "DOM nodes after load", "DOM nodes after 200 actions", "Next page beyond the server", "Deep navigation", "Source lines"],
  apps
    .filter((app) => app.built)
    .map((app) => [
      escape(app.app),
      budgeted(app, "scriptGzipBytes", kilobytes),
      budgeted(app, "firstContentfulPaintMs", (value) => `${value.toFixed(0)} ms`),
      budgeted(app, "heapBytesAfterLoad", megabytes),
      budgeted(app, "heapGrowthBytesOver200Actions", megabytes),
      budgeted(app, "domNodesAfterLoad", (value) => value.toFixed(0)),
      budgeted(app, "domNodesAfter200Actions", (value) => value.toFixed(0)),
      budgeted(app, "nextPageOverheadMs", (value) => `${value.toFixed(0)} ms`),
      budgeted(app, "deepNavigationMs", (value) => `${value.toFixed(0)} ms`),
      String(app.sourceLines),
    ]),
)}
</section>

<section id="coverage">
<h2>Coverage of Spar's surface</h2>
<p>The corpus uses <b>${used.length} of ${surface.length}</b> of the names Spar and @spar/ui export (every member of each exported module, counted when an app's source refers to it).</p>
<details><summary>Not used by any app (${unused.length})</summary><p class="names">${unused.map((name) => `<code>${escape(name)}</code>`).join(" ")}</p></details>
<details><summary>Used (${used.length})</summary><p class="names">${used.toSorted().map((name) => `<code>${escape(name)}</code>`).join(" ")}</p></details>
</section>

<section id="apps">
<h2>Each app</h2>
${specs
  .map(
    (spec) => `<h3 id="spec-${escape(spec)}">${escape(titleOf(spec))}</h3>
${apps
  .filter((app) => app.spec === spec)
  .map(
    (app) => `<details><summary>${escape(app.model)}: ${escape(standingOf(app))}, ${app.attempts} attempt(s), ${money(app.costUsd)}, ${app.sourceLines} lines in ${app.sourceFiles} files</summary>
${table(
  ["Check", "Browser", "Result", "Detail"],
  app.checks.map((check) => [
    escape(check.name),
    escape(check.engine),
    badge(check.status === "pass" ? "good" : "bad", check.status),
    escape((detailOf(check).failed ?? []).join("; ")),
  ]),
)}
</details>`,
  )
  .join("\n")}`,
  )
  .join("\n")}
</section>
</main>
</body>
</html>
`
}
