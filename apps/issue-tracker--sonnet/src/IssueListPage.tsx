import { Effect, Schema } from "effect"
import { For, Props, Reactive, Router, Show, compose, withEffect, withProps, withStore } from "spar"
import {
  IssueSummary,
  assigneeFilterOf,
  labelFilterOf,
  personName,
  projectName,
  stateFilterOf,
  stateText,
} from "./domain.ts"
import { IssueListStore, loadsList } from "./IssueListStore.ts"
import { Breadcrumb, IssueLink, ProjectHeading } from "./Parts.tsx"
import { listRoute } from "./routes.ts"

type Params = {
  readonly project: string
  readonly state?: string | undefined
  readonly label?: string | undefined
  readonly assignee?: string | undefined
}

type Filters = {
  readonly state: string
  readonly label: string
  readonly assignee: string
}

const filtersOf = (props: Params): Filters => ({
  state: stateFilterOf(props.state),
  label: labelFilterOf(props.label),
  assignee: assigneeFilterOf(props.assignee),
})

const addressOf = (project: string, filters: Filters) => ({
  project,
  ...(filters.state === "open" ? {} : { state: filters.state }),
  ...(filters.label === "any" ? {} : { label: filters.label }),
  ...(filters.assignee === "any" ? {} : { assignee: filters.assignee }),
})

const withFilters = (props: Params) =>
  Effect.gen(function* () {
    const router = yield* Router.Router
    const now = filtersOf(props)

    return {
      known: Reactive.succeed(projectName(props.project) !== null),
      current: now,
      onState: (value: string) =>
        router.go(listRoute, addressOf(props.project, { ...now, state: stateFilterOf(value) })),
      onLabel: (value: string) =>
        router.go(listRoute, addressOf(props.project, { ...now, label: labelFilterOf(value) })),
      onAssignee: (value: string) =>
        router.go(
          listRoute,
          addressOf(props.project, { ...now, assignee: assigneeFilterOf(value) }),
        ),
    }
  })

const opens = (props: Params) =>
  Effect.gen(function* () {
    const store = yield* IssueListStore

    if (projectName(props.project) === null) return

    yield* store.commands.opened({ project: props.project, ...filtersOf(props) })
  })

const IssueRow = compose(
  withProps({
    project: Schema.String,
    id: Schema.String,
    issue: Props.Reactive(IssueSummary),
  }),
)((props) => (
  <li>
    <span>#{props.id}</span>{" "}
    <IssueLink
      project={props.project}
      id={props.id}
      title={Reactive.map(props.issue, (now) => now.title)}
    />{" "}
    <span>{Reactive.map(props.issue, (now) => stateText(now.state))}</span>{" "}
    <span>{Reactive.map(props.issue, (now) => now.label)}</span>{" "}
    <span>{Reactive.map(props.issue, (now) => personName(now.assignee))}</span>
  </li>
))

const IssueListView = compose(
  withProps({
    project: Schema.String,
    state: Schema.optionalKey(Schema.String),
    label: Schema.optionalKey(Schema.String),
    assignee: Schema.optionalKey(Schema.String),
  }),
  withFilters,
  withStore(IssueListStore, (store) => ({
    loading: store.select.loading,
    loaded: store.select.loaded,
    hasIssues: store.select.hasIssues,
    empty: store.select.empty,
    issues: store.select.issues,
    count: store.select.count,
  })),
  withEffect(opens),
)((props) => (
  <section>
    <ProjectHeading project={props.project} />
    <Show when={props.known}>
      <div>
        <Breadcrumb project={props.project} suffix="" />
        <form aria-label="Filters">
          <select aria-label="State" onChange={(event) => props.onState(event.currentTarget.value)}>
            <option value="open" selected={props.current.state === "open"}>
              Open
            </option>
            <option value="closed" selected={props.current.state === "closed"}>
              Closed
            </option>
            <option value="all" selected={props.current.state === "all"}>
              All
            </option>
          </select>
          <select aria-label="Label" onChange={(event) => props.onLabel(event.currentTarget.value)}>
            <option value="" selected={props.current.label === "any"}>
              Any label
            </option>
            <option value="bug" selected={props.current.label === "bug"}>
              bug
            </option>
            <option value="feature" selected={props.current.label === "feature"}>
              feature
            </option>
            <option value="docs" selected={props.current.label === "docs"}>
              docs
            </option>
          </select>
          <select
            aria-label="Assignee"
            onChange={(event) => props.onAssignee(event.currentTarget.value)}
          >
            <option value="" selected={props.current.assignee === "any"}>
              Anyone
            </option>
            <option value="ada" selected={props.current.assignee === "ada"}>
              Ada
            </option>
            <option value="grace" selected={props.current.assignee === "grace"}>
              Grace
            </option>
            <option value="alan" selected={props.current.assignee === "alan"}>
              Alan
            </option>
            <option value="none" selected={props.current.assignee === "none"}>
              Unassigned
            </option>
          </select>
        </form>
        <Show when={props.loading}>
          <p>Loading issues…</p>
        </Show>
        <Show when={props.loaded}>
          <p role="status" aria-label="Issue count">
            {props.count}
          </p>
        </Show>
        <Show when={props.hasIssues}>
          <ul aria-label="Issues">
            <For each={props.issues} by={(issue) => String(issue.id)}>
              {(issue, key) => <IssueRow project={props.project} id={key} issue={issue} />}
            </For>
          </ul>
        </Show>
        <Show when={props.empty}>
          <p>No issues match these filters.</p>
        </Show>
      </div>
    </Show>
  </section>
))

export const IssueListPage = IssueListStore.with(IssueListView, [loadsList])
