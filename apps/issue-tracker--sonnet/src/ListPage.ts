import { Effect, Schema, pipe } from "effect"
import { Props, Reactive, Router, View } from "spar"
import { Issue } from "./api.ts"
import { Breadcrumb } from "./Breadcrumb.ts"
import {
  Choice,
  assigneeChoices,
  filtersOf,
  issueInput,
  labelChoices,
  personName,
  searchOf,
  stateChoices,
  stateWord,
  valueOf,
} from "./domain.ts"
import {
  FilterOptionView,
  FilterSelectView,
  IssueListView,
  IssueRowView,
  ListPageView,
  ListResultsView,
  LoadingIssuesView,
  NoIssuesView,
} from "./ListViews.tsx"
import { IssuesQuery } from "./Queries.ts"
import { ListParams, issueRoute, listRoute } from "./routes.ts"

const FilterSelect = View.taking(
  {
    label: Schema.String,
    choices: Schema.Array(Choice),
    current: Props.Reactive(Schema.String),
    onPick: Props.Callback(Schema.String),
  },
  Effect.fnUntraced(function* ({ label, choices, current, onPick }) {
    const options = yield* pipe(
      Reactive.succeed(choices),
      Reactive.mapBy(
        (choice: Choice) => choice.text,
        FilterOptionView,
        (_choice, key) => ({
          value: valueOf(choices, key),
          text: key,
          selected: Reactive.map(current, (now) => now === valueOf(choices, key)),
        }),
      ),
    )

    return { label, current, onPick, options }
  }),
)(FilterSelectView)

const IssueRow = View.taking(
  { item: Props.Reactive(Issue) },
  Effect.fnUntraced(function* ({ item }) {
    const router = yield* Router.Router
    const first = yield* item.get

    return {
      id: `#${first.id}`,
      link: router.link(issueRoute, { project: first.project, id: String(first.id) }),
      title: Reactive.map(item, (now) => now.title),
      state: Reactive.map(item, (now) => stateWord(now.state)),
      label: Reactive.map(item, (now) => now.label),
      assignee: Reactive.map(item, (now) => personName(now.assignee)),
    }
  }),
)(IssueRowView)

const IssueList = View.taking(
  { issues: Props.Reactive(Schema.Array(Issue)) },
  Effect.fnUntraced(function* ({ issues }) {
    return {
      rows: yield* pipe(
        issues,
        Reactive.mapBy(
          (issue: Issue) => `${issue.project}/${issue.id}`,
          IssueRow,
          (item) => ({ item }),
        ),
      ),
    }
  }),
)(IssueListView)

const ListResults = View.taking(
  { issues: Props.Reactive(Schema.Array(Issue)) },
  Effect.fnUntraced(function* ({ issues }) {
    return {
      count: Reactive.map(issues, (all) => (all.length === 1 ? "1 issue" : `${all.length} issues`)),
      list: yield* pipe(
        Reactive.map(issues, (all) => all.length > 0),
        Reactive.when(IssueList, { issues }),
      ),
      none: yield* pipe(
        Reactive.map(issues, (all) => all.length === 0),
        Reactive.when(NoIssuesView, {}),
      ),
    }
  }),
)(ListResultsView)

export const ListPage = View.taking(
  { params: Props.Reactive(ListParams) },
  Effect.fnUntraced(function* ({ params }) {
    const router = yield* Router.Router
    const filters = Reactive.map(params, filtersOf)
    const found = yield* IssuesQuery.ask(Reactive.map(filters, issueInput))
    const issues = Reactive.map(found.value, (loaded) => loaded ?? [])

    const onState = (value: string) =>
      Effect.flatMap(filters.get, (now) => router.go(listRoute, searchOf({ ...now, state: value })))
    const onLabel = (value: string) =>
      Effect.flatMap(filters.get, (now) => router.go(listRoute, searchOf({ ...now, label: value })))
    const onAssignee = (value: string) =>
      Effect.flatMap(filters.get, (now) =>
        router.go(listRoute, searchOf({ ...now, assignee: value })),
      )

    return {
      breadcrumb: yield* pipe(
        Reactive.map(params, (now) => [now.project]),
        Reactive.mapBy(
          (project: string) => project,
          Breadcrumb,
          (item) => ({ item, crumb: "" }),
        ),
      ),
      state: yield* View.child(FilterSelect, {
        label: "State",
        choices: stateChoices,
        current: Reactive.map(filters, (now) => now.state),
        onPick: onState,
      }),
      label: yield* View.child(FilterSelect, {
        label: "Label",
        choices: labelChoices,
        current: Reactive.map(filters, (now) => now.label),
        onPick: onLabel,
      }),
      assignee: yield* View.child(FilterSelect, {
        label: "Assignee",
        choices: assigneeChoices,
        current: Reactive.map(filters, (now) => now.assignee),
        onPick: onAssignee,
      }),
      loading: yield* pipe(
        Reactive.map(found.status, (status) => status !== "loaded"),
        Reactive.when(LoadingIssuesView, {}),
      ),
      results: yield* pipe(
        Reactive.map(found.status, (status) => status === "loaded"),
        Reactive.when(ListResults, { issues }),
      ),
    }
  }),
)(ListPageView)
