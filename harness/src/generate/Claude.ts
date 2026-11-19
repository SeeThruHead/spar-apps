import { Context, Effect, Layer, Schema } from "effect"
import { Shell } from "../Shell.ts"

export class ClaudeError extends Schema.TaggedError<ClaudeError, { readonly brand: unique symbol }>()("ClaudeError", {
  message: Schema.String,
}) {}

const Usage = Schema.Struct({
  input_tokens: Schema.Finite,
  output_tokens: Schema.Finite,
  cache_creation_input_tokens: Schema.Finite,
  cache_read_input_tokens: Schema.Finite,
})

const Result = Schema.Struct({
  is_error: Schema.Boolean,
  result: Schema.String,
  total_cost_usd: Schema.Finite,
  num_turns: Schema.Finite,
  duration_ms: Schema.Finite,
  usage: Usage,
  modelUsage: Schema.Record(Schema.String, Schema.Unknown),
})

export const Spent = Schema.Struct({
  costUsd: Schema.Finite,
  inputTokens: Schema.Finite,
  outputTokens: Schema.Finite,
  cacheWriteTokens: Schema.Finite,
  cacheReadTokens: Schema.Finite,
  turns: Schema.Finite,
  millis: Schema.Finite,
  modelId: Schema.String,
  said: Schema.String,
})

export type Spent = typeof Spent.Type

const decodeResult = Schema.decodeUnknownEffect(Schema.fromJsonString(Result))

type Asked = {
  readonly model: string
  readonly cwd: string
  readonly system: string
  readonly prompt: string
}

export class Claude extends Context.Service<
  Claude,
  {
    ask(asked: Asked): Effect.Effect<Spent, ClaudeError>
  }
>()("corpus/generate/Claude") {
  static readonly layerNoDeps = Layer.effect(
    Claude,
    Effect.gen(function* () {
      const shell = yield* Shell

      const ask = Effect.fn("Claude.ask")(function* (asked: Asked) {
        yield* Effect.annotateCurrentSpan({ model: asked.model, cwd: asked.cwd })

        const ran = yield* shell
          .run({
            command: Bun.which("claude") ?? "claude",
            args: [
              "-p",
              asked.prompt,
              "--model",
              asked.model,
              "--restricted",
              "--safe-mode",
              "--strict-mcp-config",
              "--tools",
              "Read,Write,Edit,Glob,Grep",
              "--permission-mode",
              "acceptEdits",
              "--permission-prompts",
              "none",
              "--system-prompt",
              asked.system,
              "--output-format",
              "json",
              "--no-session-persistence",
            ],
            cwd: asked.cwd,
            timeout: "25 minutes",
          })
          .pipe(Effect.mapError((error) => new ClaudeError({ message: error.message })))
        if (ran.timedOut) return yield* new ClaudeError({ message: "The model call timed out" })

        const result = yield* decodeResult(ran.output.trim()).pipe(
          Effect.mapError(() => new ClaudeError({ message: `Unreadable answer: ${ran.output.slice(0, 400)}` })),
        )
        if (result.is_error) return yield* new ClaudeError({ message: result.result.slice(0, 400) })

        return {
          costUsd: result.total_cost_usd,
          inputTokens: result.usage.input_tokens,
          outputTokens: result.usage.output_tokens,
          cacheWriteTokens: result.usage.cache_creation_input_tokens,
          cacheReadTokens: result.usage.cache_read_input_tokens,
          turns: result.num_turns,
          millis: result.duration_ms,
          modelId: Object.keys(result.modelUsage).join(","),
          said: result.result.slice(0, 500),
        }
      })

      return Claude.of({ ask })
    }),
  )
}
