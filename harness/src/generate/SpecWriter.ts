import { Context, Effect, FileSystem, Layer, Schema } from "effect"
import * as Json from "../Json.ts"
import * as Paths from "../Paths.ts"
import { Claude, Spent } from "./Claude.ts"

export class SpecWriterError extends Schema.TaggedError<SpecWriterError, { readonly brand: unique symbol }>()(
  "SpecWriterError",
  { message: Schema.String, cause: Schema.Defect() },
) {}

const Authoring = Schema.Struct({
  model: Schema.String,
  brief: Schema.String,
  writtenAt: Schema.String,
  spent: Spent,
})

const encodeAuthoring = Schema.encodeEffect(Schema.fromJsonString(Authoring))

const example = "crud-admin"

const written = ["spec.md", "meta.json", "e2e.spec.ts"]

type Asked = { readonly id: string; readonly model: string; readonly brief: string }

export class SpecWriter extends Context.Service<
  SpecWriter,
  {
    write(asked: Asked): Effect.Effect<Spent, SpecWriterError>
  }
>()("corpus/generate/SpecWriter") {
  static readonly layerNoDeps = Layer.effect(
    SpecWriter,
    Effect.gen(function* () {
      const fs = yield* FileSystem.FileSystem
      const claude = yield* Claude

      const write = Effect.fn("SpecWriter.write")(
        function* (asked: Asked) {
          yield* Effect.annotateCurrentSpan({ id: asked.id, model: asked.model })

          const sandbox = `${Paths.sandboxes}/spec-${asked.id}`
          const target = `${Paths.specs}/${asked.id}`
          const startedAt = yield* Effect.clockWith((clock) => clock.currentTimeMillis)

          yield* fs.remove(sandbox, { recursive: true, force: true })
          yield* fs.makeDirectory(`${sandbox}/example`, { recursive: true })
          yield* Effect.forEach(
            written,
            (file) => fs.copyFile(`${Paths.specs}/${example}/${file}`, `${sandbox}/example/${file}`),
            { discard: true },
          )
          yield* fs.writeFileString(`${sandbox}/BRIEF.md`, asked.brief)

          const spent = yield* claude.ask({
            model: asked.model,
            cwd: sandbox,
            system: "You write precise specifications and tests for small web applications. You work only inside the current directory.",
            prompt: yield* fs.readFileString(`${Paths.prompts}/spec.md`),
          })
          const missing = yield* Effect.filter(written, (file) => Effect.map(fs.exists(`${sandbox}/${file}`), (found) => !found))
          if (missing.length > 0) return yield* Effect.fail(`The model did not write ${missing.join(", ")}`)

          const hasDetector = yield* fs.exists(`${sandbox}/mistake.spec.ts`)
          const authoring = yield* encodeAuthoring({
            model: asked.model,
            brief: asked.brief,
            writtenAt: Json.isoOf(startedAt),
            spent,
          })

          yield* fs.makeDirectory(target, { recursive: true })
          yield* Effect.forEach(
            hasDetector ? [...written, "mistake.spec.ts"] : written,
            (file) => fs.copyFile(`${sandbox}/${file}`, `${target}/${file}`),
            { discard: true },
          )
          yield* fs.writeFileString(`${target}/authoring.json`, authoring)

          return spent
        },
        Effect.mapError((cause) => new SpecWriterError({ message: String(cause), cause })),
      )

      return SpecWriter.of({ write })
    }),
  )
}
