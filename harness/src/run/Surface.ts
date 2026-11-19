import * as Ui from "@spar/ui"
import { Array, Effect, FileSystem, Predicate } from "effect"
import * as Spar from "spar"
import type { Entry } from "../Corpus.ts"
import * as Paths from "../Paths.ts"

const membersOf = (namespace: string, value: unknown): ReadonlyArray<string> =>
  Predicate.isObjectKeyword(value) ? Object.keys(value).map((member) => `${namespace}.${member}`) : []

const sparNames: ReadonlyArray<string> = Object.entries(Spar).flatMap(([namespace, value]) =>
  membersOf(namespace, value),
)

const uiNames: ReadonlyArray<string> = Object.entries(Ui).flatMap(([name, value]) =>
  name === "Toast" || name === "Tooltip" ? membersOf(name, value) : [name],
)

export const names: ReadonlyArray<string> = [...sparNames, ...uiNames]

const usedIn = (text: string): ReadonlyArray<string> =>
  names.filter((name) => new RegExp(`(?<![A-Za-z0-9_.])${name.replace(".", "\\.")}(?![A-Za-z0-9_])`).test(text))

export const usedBy = Effect.fnUntraced(function* (entry: Entry) {
  const fs = yield* FileSystem.FileSystem
  const root = `${Paths.apps}/${entry.app}/src`
  const exists = yield* fs.exists(root)
  if (!exists) return []

  const files = (yield* fs.readDirectory(root, { recursive: true })).filter(
    (file) => /\.(ts|tsx)$/.test(file) && !file.startsWith("entry/"),
  )
  const texts = yield* Effect.forEach(files, (file) => fs.readFileString(`${root}/${file}`))

  return Array.dedupe(texts.flatMap(usedIn))
})
