import { homedir } from "node:os"

const root = new URL("../../", import.meta.url).pathname

const home = homedir()

export const repo = root

export const specs = `${root}specs`

export const apps = `${root}apps`

export const templateOf = (framework: string): string =>
  framework === "spar" ? `${root}template` : `${root}template-${framework}`

export const prompts = `${root}prompts`

export const upstream = `${root}upstream`

export const results = `${root}results`

export const sandboxes = `${home}/tmp/investigations/spar-apps/gen`

export const appName = (spec: string, model: string, variant: string): string =>
  variant === "spar" ? `${spec}--${model}` : `${spec}--${model}-${variant}`

export const rootFile = (variant: string): string => (variant === "react" ? "src/App.tsx" : "src/app.ts")
