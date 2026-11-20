import { Effect, Schema } from "effect"
import {
  Events,
  For,
  Reactive,
  Show,
  UiState,
  compose,
  withEffect,
  withProps,
  withStore,
} from "spar"
import { idOf, projectName } from "./domain.ts"
import { IssueStore, changesState, loadsIssue } from "./IssueStore.ts"
import { Breadcrumb, IssueLink, ProjectHeading } from "./Parts.tsx"
import { Server } from "./server/Server.ts"

const withKnown = (props: { readonly project: string }) =>
  Effect.succeed({ known: Reactive.succeed(projectName(props.project) !== null) })

const withComment = Effect.fnUntraced(function* (props: {
  readonly project: string
  readonly id: string
}) {
  const store = yield* IssueStore
  const server = yield* Server
  const comment = yield* UiState.make("comment", Schema.String, "")

  return {
    comment,
    onComment: (typed: string) => UiState.set(comment, typed),
    onPost: Effect.gen(function* () {
      const text = yield* comment.get

      if (text.trim() === "") return yield* store.commands.commentRejected()

      yield* store.commands.commentStarted()

      const added = yield* server.addComment(props.project, idOf(props.id), text)

      yield* store.commands.commentAdded(added)
      yield* UiState.set(comment, "")
    }),
  }
})

const opens = (props: { readonly project: string; readonly id: string }) =>
  Effect.gen(function* () {
    const store = yield* IssueStore

    if (projectName(props.project) === null) return

    yield* store.commands.opened({ project: props.project, id: idOf(props.id) })
  })

const IssuePageView = compose(
  withProps({ project: Schema.String, id: Schema.String }),
  withKnown,
  withStore(IssueStore, (store) => ({
    loading: store.select.loading,
    missing: store.select.missing,
    ready: store.select.ready,
    title: store.select.title,
    stateText: store.select.stateText,
    label: store.select.label,
    assignee: store.select.assignee,
    toggleLabel: store.select.toggleLabel,
    changing: store.select.changing,
    hasProblem: store.select.hasProblem,
    problem: store.select.problem,
    parents: store.select.parents,
    hasParent: store.select.hasParent,
    subtasks: store.select.subtasks,
    hasSubtasks: store.select.hasSubtasks,
    noSubtasks: store.select.noSubtasks,
    comments: store.select.comments,
    hasComments: store.select.hasComments,
    noComments: store.select.noComments,
    hasCommentProblem: store.select.hasCommentProblem,
    commentProblem: store.select.commentProblem,
    posting: store.select.posting,
    onToggle: Effect.flatMap(store.select.next.get, (to) => store.commands.stateRequested(to)),
  })),
  withComment,
  withEffect(opens),
)((props) => (
  <section>
    <ProjectHeading project={props.project} />
    <Show when={props.known}>
      <div>
        <Breadcrumb project={props.project} suffix={`#${props.id}`} />
        <Show when={props.loading}>
          <p>Loading issue…</p>
        </Show>
        <Show when={props.missing}>
          <h2>Issue not found</h2>
        </Show>
        <Show when={props.ready}>
          <article>
            <h2>{props.title}</h2>
            <p role="status" aria-label="Issue state">
              {props.stateText}
            </p>
            <p>Label: {props.label}</p>
            <p>Assignee: {props.assignee}</p>
            <Show when={props.hasParent}>
              <p>
                Sub-task of{" "}
                <For each={props.parents} by={(parent) => String(parent.id)}>
                  {(parent, key) => (
                    <IssueLink
                      project={props.project}
                      id={key}
                      title={Reactive.map(parent, (now) => now.title)}
                    />
                  )}
                </For>
              </p>
            </Show>
            <button type="button" disabled={props.changing} onClick={props.onToggle}>
              {props.toggleLabel}
            </button>
            <Show when={props.hasProblem}>
              <p role="alert">{props.problem}</p>
            </Show>
            <h3>Sub-tasks</h3>
            <Show when={props.hasSubtasks}>
              <ul aria-label="Sub-tasks">
                <For each={props.subtasks} by={(task) => String(task.id)}>
                  {(task, key) => (
                    <li>
                      <IssueLink
                        project={props.project}
                        id={key}
                        title={Reactive.map(task, (now) => now.title)}
                      />{" "}
                      <span>{Reactive.map(task, (now) => (now.state === "open" ? "Open" : "Closed"))}</span>
                    </li>
                  )}
                </For>
              </ul>
            </Show>
            <Show when={props.noSubtasks}>
              <p>No sub-tasks.</p>
            </Show>
            <h3>Comments</h3>
            <Show when={props.hasComments}>
              <ul aria-label="Comments">
                <For each={props.comments} by={(comment) => String(comment.n)}>
                  {(comment) => (
                    <li>{Reactive.map(comment, (now) => `${now.author}: ${now.body}`)}</li>
                  )}
                </For>
              </ul>
            </Show>
            <Show when={props.noComments}>
              <p>No comments yet.</p>
            </Show>
            <form aria-label="Add comment" onSubmit={Events.prevent(props.onPost)}>
              <label for="comment-text">Comment</label>
              <textarea
                id="comment-text"
                value={props.comment}
                onInput={(event) => props.onComment(event.currentTarget.value)}
              />
              <button type="submit" disabled={props.posting}>
                Post comment
              </button>
              <Show when={props.hasCommentProblem}>
                <p role="alert">{props.commentProblem}</p>
              </Show>
            </form>
          </article>
        </Show>
      </div>
    </Show>
  </section>
))

export const IssuePage = IssueStore.with(IssuePageView, [loadsIssue, changesState])
