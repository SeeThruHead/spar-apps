import { Array, Context, Effect, FileSystem, Layer, Schema } from "effect"
import * as Paths from "./Paths.ts"
import { Shell } from "./Shell.ts"
import type { Ran } from "./Shell.ts"

export class BuilderError extends Schema.TaggedError<BuilderError, { readonly brand: unique symbol }>()(
  "BuilderError",
  { message: Schema.String, cause: Schema.Defect() },
) {}

export const Built = Schema.Struct({
  ok: Schema.Boolean,
  stage: Schema.Literals(["typecheck", "build", "passed", "nothing written"]),
  codes: Schema.Array(Schema.String),
  output: Schema.String,
})

export type Built = typeof Built.Type

const codesIn = (output: string): ReadonlyArray<string> =>
  Array.dedupe(output.match(/\b(?:[A-Z]{3,}(?:_[A-Z0-9]+)+|TS\d{4,5})\b/g) ?? [])

const failedAt = (stage: "typecheck" | "build", ran: Ran): Built => ({
  ok: false,
  stage,
  codes: codesIn(ran.output),
  output: ran.output.slice(-16_000),
})

const passed: Built = { ok: true, stage: "passed", codes: [], output: "" }

export class Builder extends Context.Service<
  Builder,
  {
    readonly install: Effect.Effect<void, BuilderError>
    build(app: string, rootFile: string): Effect.Effect<Built, BuilderError>
  }
>()("corpus/Builder") {
  static readonly layerNoDeps = Layer.effect(
    Builder,
    Effect.gen(function* () {
      const fs = yield* FileSystem.FileSystem
      const shell = yield* Shell

      const install = shell.run({ command: "bun", args: ["install"], cwd: Paths.repo, timeout: "3 minutes" }).pipe(
        Effect.asVoid,
        Effect.mapError((cause) => new BuilderError({ message: cause.message, cause })),
      )

      const build = Effect.fn("Builder.build")(
        function* (app: string, rootFile: string) {
          yield* Effect.annotateCurrentSpan({ app })

          const cwd = `${Paths.apps}/${app}`
          const wrote = yield* fs.exists(`${cwd}/${rootFile}`)
          if (!wrote)
            return { ok: false, stage: "nothing written", codes: [], output: `${rootFile} was not written` } satisfies Built

          const typed = yield* shell.run({ command: "bun", args: ["run", "typecheck"], cwd, timeout: "3 minutes" })
          const bundled = yield* shell.run({ command: "bun", args: ["run", "build"], cwd, timeout: "3 minutes" })
          if (typed.exitCode === 0 && bundled.exitCode === 0) return passed

          const both = {
            ...bundled,
            output: `Typecheck (exit ${typed.exitCode}):\n${typed.output.slice(0, 9_000)}\n\nBuild with Spar's checks (exit ${bundled.exitCode}):\n${bundled.output.slice(-6_000)}`,
          }

          return failedAt(typed.exitCode === 0 ? "build" : "typecheck", both)
        },
        Effect.mapError((cause) => new BuilderError({ message: String(cause), cause })),
      )

      return Builder.of({ install, build })
    }),
  )
}
