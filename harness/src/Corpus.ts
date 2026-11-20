import { Context, Effect, FileSystem, Layer, Option, Schema } from "effect"
import { Generation } from "./generate/Generator.ts"
import * as Paths from "./Paths.ts"

export class CorpusError extends Schema.TaggedError<CorpusError, { readonly brand: unique symbol }>()("CorpusError", {
  message: Schema.String,
  cause: Schema.Defect(),
}) {}

export const Meta = Schema.Struct({
  title: Schema.String,
  kind: Schema.Literals(["good", "problem"]),
  mistake: Schema.optional(Schema.String),
  mistakeTitle: Schema.optional(Schema.String),
  tempts: Schema.optional(Schema.String),
  features: Schema.Record(Schema.String, Schema.Union([Schema.String, Schema.Finite, Schema.Boolean])),
})

export type Meta = typeof Meta.Type

export type Entry = {
  readonly app: string
  readonly generation: Generation
  readonly meta: Meta
  readonly built: boolean
  readonly sourceLines: number
  readonly sourceFiles: number
}

const decodeGeneration = Schema.decodeUnknownEffect(Schema.fromJsonString(Generation))

const decodeMeta = Schema.decodeUnknownEffect(Schema.fromJsonString(Meta))

export class Corpus extends Context.Service<
  Corpus,
  {
    readonly entries: Effect.Effect<ReadonlyArray<Entry>, CorpusError>
  }
>()("corpus/Corpus") {
  static readonly layerNoDeps = Layer.effect(
    Corpus,
    Effect.gen(function* () {
      const fs = yield* FileSystem.FileSystem

      const sourceOf = Effect.fnUntraced(function* (app: string) {
        const files = (yield* fs.readDirectory(`${Paths.apps}/${app}/src`, { recursive: true })).filter(
          (file) => /\.(ts|tsx|css)$/.test(file) && !file.startsWith("entry/"),
        )
        const texts = yield* Effect.forEach(files, (file) => fs.readFileString(`${Paths.apps}/${app}/src/${file}`))

        return {
          sourceFiles: files.length,
          sourceLines: texts.reduce((sum, text) => sum + text.split("\n").length, 0),
        }
      })

      const entryOf = Effect.fnUntraced(function* (app: string) {
        const written = yield* fs.exists(`${Paths.apps}/${app}/generation.json`)
        if (!written) return Option.none<Entry>()

        const generation = yield* Effect.flatMap(
          fs.readFileString(`${Paths.apps}/${app}/generation.json`),
          decodeGeneration,
        )
        const meta = yield* Effect.flatMap(
          fs.readFileString(`${Paths.specs}/${generation.spec}/meta.json`),
          decodeMeta,
        )
        const page = yield* fs.exists(`${Paths.apps}/${app}/dist/index.html`)
        const script = yield* fs.exists(`${Paths.apps}/${app}/dist/client.js`)
        const built = page || script
        const hasSource = yield* fs.exists(`${Paths.apps}/${app}/src`)
        const source = hasSource ? yield* sourceOf(app) : { sourceFiles: 0, sourceLines: 0 }

        return Option.some<Entry>({ app, generation, meta, built: built && generation.ok, ...source })
      })

      const entries = Effect.gen(function* () {
        const names = yield* fs.readDirectory(Paths.apps)
        const found = yield* Effect.forEach(names.toSorted(), entryOf)

        return found.flatMap(Option.toArray)
      }).pipe(Effect.mapError((cause) => new CorpusError({ message: String(cause), cause })))

      return Corpus.of({ entries })
    }),
  )
}
