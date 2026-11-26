import { Context, Effect, FileSystem, Layer, Result, Schema } from "effect"
import type { PlatformError } from "effect"
import { Builder, Built } from "../Builder.ts"
import type { BuilderError } from "../Builder.ts"
import * as Json from "../Json.ts"
import * as Paths from "../Paths.ts"
import { Shell } from "../Shell.ts"
import { Claude, Spent } from "./Claude.ts"

export class GeneratorError extends Schema.TaggedError<GeneratorError, { readonly brand: unique symbol }>()("GeneratorError", {
  message: Schema.String,
  cause: Schema.Defect(),
}) {}

export const Variant = Schema.Literals(["spar", "react", "forced"])

export type Variant = typeof Variant.Type

const Attempt = Schema.Struct({
  number: Schema.Int,
  prompt: Schema.Literals(["write", "fix"]),
  spent: Schema.NullOr(Spent),
  failure: Schema.NullOr(Schema.String),
  built: Built,
})

type Attempt = typeof Attempt.Type

export const Generation = Schema.Struct({
  spec: Schema.String,
  model: Schema.String,
  framework: Schema.String,
  variant: Schema.optionalKey(Variant),
  sparCommit: Schema.String,
  llmsSha256: Schema.String,
  specSha256: Schema.String,
  promptSha256: Schema.String,
  startedAt: Schema.String,
  attempts: Schema.Array(Attempt),
  ok: Schema.Boolean,
})

export type Generation = typeof Generation.Type

const encodeGeneration = Schema.encodeEffect(Schema.fromJsonString(Generation))

const sha256 = (text: string): string => new Bun.CryptoHasher("sha256").update(text).digest("hex")

const maxAttempts = 3

type Asked = { readonly spec: string; readonly model: string; readonly variant: Variant }

const frameworkOf = (variant: Variant): "spar" | "react" => (variant === "react" ? "react" : "spar")

const promptOf = (variant: Variant, name: "write" | "fix"): string =>
  variant === "spar" ? `${name}.md` : `${name}-${variant}.md`

const nameOf = (asked: Asked): string => Paths.appName(asked.spec, asked.model, asked.variant)

const keptOf = (sandbox: string): string => `${sandbox}.failed-attempts`

const Rendered = Schema.fromJsonString(
  Schema.Struct({ features: Schema.Struct({ ssr: Schema.optionalKey(Schema.Boolean) }) }),
)

export class Generator extends Context.Service<
  Generator,
  {
    generate(asked: Asked): Effect.Effect<Generation, GeneratorError>
  }
>()("corpus/generate/Generator") {
  static readonly layerNoDeps = Layer.effect(
    Generator,
    Effect.gen(function* () {
      const fs = yield* FileSystem.FileSystem
      const shell = yield* Shell
      const claude = yield* Claude
      const builder = yield* Builder

      const templateFor = Effect.fnUntraced(function* (asked: Asked) {
        if (asked.variant === "react") return Paths.templateOf("react")

        const meta = yield* Effect.flatMap(
          fs.readFileString(`${Paths.specs}/${asked.spec}/meta.json`),
          Schema.decodeUnknownEffect(Rendered),
        )

        return Paths.templateOf(meta.features.ssr === true ? "ssr" : "spar")
      })

      const publish = Effect.fnUntraced(function* (sandbox: string, asked: Asked) {
        const app = nameOf(asked)
        const template = yield* templateFor(asked)
        const target = `${Paths.apps}/${app}`

        yield* fs.remove(target, { recursive: true, force: true })
        yield* fs.makeDirectory(target, { recursive: true })
        yield* fs.copy(template, target)
        yield* fs.remove(`${target}/CONTRACT.md`, { force: true })
        yield* fs.copy(`${sandbox}/src`, `${target}/src`, { overwrite: true })
        yield* fs.copy(`${template}/src`, `${target}/src`, { overwrite: true })

        const files = yield* fs.readDirectory(`${target}/src`, { recursive: true })
        const emptied = yield* Effect.filter(files, (file) =>
          Effect.map(fs.readFileString(`${target}/src/${file}`).pipe(Effect.orElseSucceed(() => "x")), (text) => text.trim() === ""),
        )

        yield* Effect.forEach(emptied, (file) => fs.remove(`${target}/src/${file}`), { discard: true })

        const manifest = yield* fs.readFileString(`${template}/package.json`)

        yield* fs.writeFileString(`${target}/package.json`, manifest.replace("@corpus/APP", `@corpus/${app}`))
      })

      const attempt = Effect.fnUntraced(function* (
        asked: Asked,
        sandbox: string,
        system: string,
        number: number,
      ) {
        const prompt = number === 1 ? "write" : "fix"
        const text = yield* fs.readFileString(`${Paths.prompts}/${promptOf(asked.variant, prompt)}`)
        const answer = yield* Effect.result(
          claude.ask({ model: asked.model, cwd: sandbox, system, prompt: text }),
        )

        yield* publish(sandbox, asked)

        yield* builder.install

        const built = yield* builder.build(nameOf(asked), Paths.rootFile(asked.variant))

        yield* fs.writeFileString(`${sandbox}/BUILD_ERRORS.txt`, `Failing step: ${built.stage}\n\n${built.output}`)
        yield* built.ok ? Effect.void : fs.copy(`${sandbox}/src`, `${keptOf(sandbox)}/${number}`)

        return {
          number,
          prompt,
          spent: Result.isSuccess(answer) ? answer.success : null,
          failure: Result.isFailure(answer) ? answer.failure.message : null,
          built,
        } satisfies Attempt
      })

      const attempts: (
        asked: Asked,
        sandbox: string,
        system: string,
        made: ReadonlyArray<Attempt>,
      ) => Effect.Effect<
        ReadonlyArray<Attempt>,
        PlatformError.PlatformError | BuilderError | Schema.SchemaError
      > = Effect.fnUntraced(function* (
        asked,
        sandbox,
        system,
        made,
      ) {
        const next = yield* attempt(asked, sandbox, system, made.length + 1)
        const all = [...made, next]
        if (next.built.ok) return all
        if (next.failure !== null) return all
        if (all.length >= maxAttempts) return all

        return yield* attempts(asked, sandbox, system, all)
      })

      const prepared = Effect.fnUntraced(function* (asked: Asked) {
        const sandbox = `${Paths.sandboxes}/${nameOf(asked)}`
        const llms = asked.variant === "react" ? "" : yield* fs.readFileString(`${Paths.upstream}/current/LLMS.md`)
        const spec = yield* fs.readFileString(`${Paths.specs}/${asked.spec}/spec.md`)

        yield* fs.remove(sandbox, { recursive: true, force: true })
        yield* fs.remove(keptOf(sandbox), { recursive: true, force: true })
        yield* fs.makeDirectory(sandbox, { recursive: true })
        const template = yield* templateFor(asked)

        yield* fs.copy(template, sandbox)
        yield* asked.variant === "react" ? Effect.void : fs.writeFileString(`${sandbox}/LLMS.md`, llms)
        yield* asked.variant === "forced"
          ? fs.copyFile(`${Paths.specs}/${asked.spec}/forced.md`, `${sandbox}/MISTAKE.md`)
          : Effect.void
        yield* fs.writeFileString(`${sandbox}/SPEC.md`, spec)

        return { sandbox, llms, spec }
      })

      const generate = Effect.fn("Generator.generate")(
        function* (asked: Asked) {
          yield* Effect.annotateCurrentSpan(asked)

          const startedAt = yield* Effect.clockWith((clock) => clock.currentTimeMillis)
          const { sandbox, llms, spec } = yield* prepared(asked)
          const system = yield* fs.readFileString(`${Paths.prompts}/system.md`)
          const write = yield* fs.readFileString(`${Paths.prompts}/${promptOf(asked.variant, "write")}`)
          const fix = yield* fs.readFileString(`${Paths.prompts}/${promptOf(asked.variant, "fix")}`)
          const template = yield* templateFor(asked)
          const contract = yield* fs.readFileString(`${template}/CONTRACT.md`)
          const commit = yield* shell.run({
            command: "git",
            args: ["-C", `${Paths.upstream}/current`, "rev-parse", "--short", "HEAD"],
            cwd: Paths.repo,
            timeout: "20 seconds",
          })
          const made = yield* attempts(asked, sandbox, system.trim(), [])
          const failedKept = yield* fs.exists(keptOf(sandbox))

          yield* failedKept ? fs.copy(keptOf(sandbox), `${Paths.apps}/${nameOf(asked)}/attempts`) : Effect.void
          const generation: Generation = {
            spec: asked.spec,
            model: asked.model,
            framework: frameworkOf(asked.variant),
            variant: asked.variant,
            sparCommit: commit.output.trim(),
            llmsSha256: llms === "" ? "" : sha256(llms),
            specSha256: sha256(spec),
            promptSha256: sha256([system, write, fix, contract].join("\n")),
            startedAt: Json.isoOf(startedAt),
            attempts: made,
            ok: made.at(-1)?.built.ok ?? false,
          }

          const text = yield* encodeGeneration(generation)

          yield* fs.writeFileString(`${Paths.apps}/${nameOf(asked)}/generation.json`, text)

          return generation
        },
        Effect.mapError((cause) => new GeneratorError({ message: String(cause), cause })),
      )

      return Generator.of({ generate })
    }),
  )
}
