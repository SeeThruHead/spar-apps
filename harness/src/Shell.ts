import { Context, Duration, Effect, Layer, Option, Schema, Stream } from "effect"
import { ChildProcess, ChildProcessSpawner } from "effect/process"

export class ShellError extends Schema.TaggedError<ShellError, { readonly brand: unique symbol }>()("ShellError", {
  command: Schema.String,
  message: Schema.String,
  cause: Schema.Defect(),
}) {}

export const Ran = Schema.Struct({
  exitCode: Schema.Int,
  output: Schema.String,
  timedOut: Schema.Boolean,
  millis: Schema.Finite,
})

export type Ran = typeof Ran.Type

type Asked = {
  readonly command: string
  readonly args: ReadonlyArray<string>
  readonly cwd: string
  readonly timeout: Duration.Input
  readonly env?: Readonly<Record<string, string>>
}

const marker = "CORPUS_RUN"

const environOf = (pid: string): Promise<string> =>
  Bun.file(`/proc/${pid}/environ`)
    .text()
    .catch(() => "")

export class Shell extends Context.Service<
  Shell,
  {
    readonly runId: string
    readonly marker: Readonly<Record<string, string>>
    run(asked: Asked): Effect.Effect<Ran, ShellError>
    readonly survivors: Effect.Effect<ReadonlyArray<string>, ShellError>
  }
>()("corpus/Shell") {
  static readonly layerNoDeps = Layer.effect(
    Shell,
    Effect.gen(function* () {
      const spawner = yield* ChildProcessSpawner.ChildProcessSpawner
      const runId = `corpus-${process.pid}-${yield* Effect.clockWith((clock) => clock.currentTimeMillis)}`

      const run = Effect.fn("Shell.run")(function* (asked: Asked) {
        yield* Effect.annotateCurrentSpan({ command: asked.command, cwd: asked.cwd })

        const started = yield* Effect.clockWith((clock) => clock.currentTimeMillis)
        const collected = yield* Effect.scoped(
          Effect.gen(function* () {
            const handle = yield* spawner.spawn(
              ChildProcess.make(asked.command, asked.args, {
                cwd: asked.cwd,
                env: { ...asked.env, [marker]: runId },
                extendEnv: true,
                stdin: "ignore",
                forceKillAfter: "5 seconds",
              }),
            )
            const output = yield* Stream.mkString(Stream.decodeText(handle.all))
            const exitCode = yield* handle.exitCode

            return { exitCode: Number(exitCode), output }
          }),
        ).pipe(Effect.timeoutOption(asked.timeout))
        const ended = yield* Effect.clockWith((clock) => clock.currentTimeMillis)

        return Option.match(collected, {
          onNone: (): Ran => ({
            exitCode: 124,
            output: `Timed out after ${Duration.format(Duration.fromInputUnsafe(asked.timeout))}`,
            timedOut: true,
            millis: ended - started,
          }),
          onSome: (done): Ran => ({ ...done, timedOut: false, millis: ended - started }),
        })
      }, Effect.mapError((cause) => new ShellError({ command: "spawn", message: String(cause), cause })))

      const survivors = Effect.tryPromise({
        try: async () => {
          const pids = (await Array.fromAsync(new Bun.Glob("[0-9]*").scan({ cwd: "/proc", onlyFiles: false }))).filter(
            (pid) => pid !== String(process.pid),
          )
          const environs = await Promise.all(pids.map(async (pid) => [pid, await environOf(pid)] as const))

          return environs.filter(([, environ]) => environ.includes(`${marker}=${runId}`)).map(([pid]) => pid)
        },
        catch: (cause) => new ShellError({ command: "survivors", message: String(cause), cause }),
      })

      return Shell.of({ runId, marker: { [marker]: runId }, run, survivors })
    }),
  )
}
