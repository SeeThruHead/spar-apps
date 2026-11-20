import { defineConfig, devices } from "@playwright/test"
import { readFileSync } from "node:fs"

type Target = {
  readonly app: string
  readonly spec: string
  readonly url: string
  readonly verifyUrl: string | null
  readonly ssr: boolean
}

const targets: ReadonlyArray<Target> = JSON.parse(readFileSync(process.env["CORPUS_TARGETS"] ?? "results/targets.json", "utf8"))

const server = process.env["SPAR_BROWSER_SERVER"]

const engines = {
  chromium: { ...devices["Desktop Chrome"] },
  firefox: { ...devices["Desktop Firefox"] },
  webkit: {
    ...devices["Desktop Safari"],
    ...(server === undefined ? {} : { connectOptions: { wsEndpoint: server } }),
  },
}

const engineNames = ["chromium", "firefox", "webkit"] as const

export default defineConfig({
  testDir: ".",
  timeout: 30_000,
  expect: { timeout: 5_000 },
  retries: 1,
  workers: 2,
  fullyParallel: false,
  reporter: [["json", { outputFile: process.env["CORPUS_REPORT"] ?? "results/e2e.json" }]],
  use: { trace: "off", video: "off", screenshot: "off" },
  projects: targets.flatMap((target) => [
    ...engineNames.map((engine) => ({
      name: `${target.app}:${engine}`,
      testMatch: [`specs/${target.spec}/e2e.spec.ts`, `specs/${target.spec}/mistake.spec.ts`],
      use: { ...engines[engine], baseURL: target.url },
    })),
    {
      name: `${target.app}:perf`,
      testMatch: ["kit/perf/*.spec.ts", `specs/${target.spec}/perf.spec.ts`],
      retries: 0,
      use: { ...engines.chromium, baseURL: target.url },
    },
    ...(target.ssr
      ? [
          {
            name: `${target.app}:ssr`,
            testMatch: ["kit/ssr/*.spec.ts"],
            use: { ...engines.chromium, baseURL: target.url },
          },
        ]
      : []),
    ...(target.verifyUrl === null
      ? []
      : [
          {
            name: `${target.app}:verify`,
            testMatch: [`specs/${target.spec}/e2e.spec.ts`, `specs/${target.spec}/mistake.spec.ts`],
            use: { ...engines.chromium, baseURL: target.verifyUrl },
          },
        ]),
  ]),
})
