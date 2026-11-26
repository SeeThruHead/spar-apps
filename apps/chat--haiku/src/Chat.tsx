import { Effect, Option, Schema, Stream } from "effect"
import { Events, For, Form, Handle, Reactive, Show, compose, withEffect } from "spar"
import { ChatStore, type Incoming, type Status } from "./ChatStore.ts"
import { ChatServer } from "./server/ChatServer.ts"

const Draft = Schema.Struct({ text: Schema.String })

const isAtBottom = (log: Handle.Handle, end: Handle.Handle) =>
  Effect.map(
    Effect.all([Handle.measure(log), Handle.measure(end)]),
    ([box, tail]) =>
      Option.isSome(box) &&
      Option.isSome(tail) &&
      tail.value.top + tail.value.height <= box.value.top + box.value.height + 40,
  )

const withChat = Effect.fnUntraced(function* () {
  const store = yield* ChatStore
  const server = yield* ChatServer
  const log = yield* Handle.make
  const end = yield* Handle.make
  const input = yield* Handle.make
  const form = yield* Form.make(Draft, { text: "" })

  const attempt = (id: number, text: string) =>
    Effect.flatMap(
      Effect.catch(
        Effect.map(server.send(text), (): Status => "Sent"),
        () => Effect.succeed<Status>("Failed"),
      ),
      (status) => store.commands.statusChanged({ id, status }),
    )

  const submit = (text: string) =>
    Effect.gen(function* () {
      const trimmed = text.trim()
      if (trimmed.length === 0) return
      const id = (yield* store.select.messages.get).length + 1
      yield* store.commands.sent({ id, text: trimmed })
      yield* form.reset
      yield* Handle.focus(input)
      yield* Handle.scrollIntoView(end)
      yield* attempt(id, trimmed)
    })

  const retry = (id: number) =>
    Effect.gen(function* () {
      const found = (yield* store.select.messages.get).find((message) => message.id === id)
      if (found === undefined) return
      yield* store.commands.statusChanged({ id, status: "Sending" })
      yield* attempt(id, found.text)
    })

  const receive = (incoming: Incoming) =>
    Effect.gen(function* () {
      const wasAtBottom = yield* isAtBottom(log, end)
      yield* store.commands.received(incoming)
      if (wasAtBottom) yield* Handle.scrollIntoView(end)
    })

  yield* store.commands.interrupted()

  return {
    messages: store.select.messages,
    log,
    end,
    input,
    field: form.field("text"),
    onSubmit: form.submitThen(({ text }) => submit(text), Effect.void),
    onRetry: retry,
    incoming: server.incoming,
    receive,
  }
})

const followChat = (props: {
  readonly end: Handle.Handle
  readonly incoming: Stream.Stream<Incoming>
  readonly receive: (incoming: Incoming) => Effect.Effect<void>
}) =>
  Effect.gen(function* () {
    yield* Effect.sleep("10 millis")
    yield* Handle.scrollIntoView(props.end)
    yield* Stream.runForEach(props.incoming, props.receive)
  })

export const Chat = compose(
  withChat,
  withEffect(followChat),
)((props) => (
  <div class="chat">
    <h1>Chat room</h1>
    <div role="log" aria-label="Messages" class="log" ref={props.log}>
      <ul class="messages">
        <For each={props.messages} by={(message) => message.id}>
          {(message, key) => (
            <li class="message">
              <span class="author">{Reactive.map(message, (now) => now.author)}</span>{" "}
              <span class="text">{Reactive.map(message, (now) => now.text)}</span>
              <Show when={Reactive.map(message, (now) => now.status !== null)}>
                <span class="status">{Reactive.map(message, (now) => now.status ?? "")}</span>
              </Show>
              <Show when={Reactive.map(message, (now) => now.status === "Failed")}>
                <button type="button" onClick={props.onRetry(key)}>
                  Retry
                </button>
              </Show>
            </li>
          )}
        </For>
      </ul>
      <div ref={props.end} />
    </div>
    <form aria-label="Send message" class="composer" onSubmit={Events.prevent(props.onSubmit)}>
      <input type="text" aria-label="Message" ref={props.input} {...Form.text(props.field)} />
      <button type="submit">Send</button>
    </form>
  </div>
))
