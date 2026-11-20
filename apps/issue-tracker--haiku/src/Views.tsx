import { Schema } from "effect"
import { Events, Props, Router, View } from "spar"

export const EmptyView = View.make("EmptyView", {}, () => <span hidden />)

export const NoPageView = View.make("NoPageView", {}, () => <h1>Page not found</h1>)

export const HomeView = View.make("HomeView", {}, () => (
  <section>
    <h1>Projects</h1>
    <p>Choose a project.</p>
  </section>
))

export const TextView = View.make(
  "TextView",
  { text: Props.Reactive(Schema.String) },
  (props) => <p>{props.text}</p>,
)

export const AlertView = View.make(
  "AlertView",
  { text: Props.Reactive(Schema.String) },
  (props) => <p role="alert">{props.text}</p>,
)

export const ShellView = View.make(
  "ShellView",
  {
    home: Router.Link,
    web: Router.Link,
    api: Router.Link,
    page: Props.Element,
  },
  (props) => (
    <div>
      <header>
        <a href={props.home.href} onClick={props.home.onClick}>
          Issue tracker
        </a>
        <span>Signed in as Ada</span>
      </header>
      <nav aria-label="Projects">
        <a href={props.web.href} onClick={props.web.onClick}>
          Web app
        </a>
        <a href={props.api.href} onClick={props.api.onClick}>
          API
        </a>
      </nav>
      <main>{props.page}</main>
    </div>
  ),
)

export const ProjectView = View.make(
  "ProjectView",
  { heading: Schema.String, page: Props.Element },
  (props) => (
    <section>
      <h1>{props.heading}</h1>
      {props.page}
    </section>
  ),
)

export const IssuesLayoutView = View.make(
  "IssuesLayoutView",
  { issues: Router.Link, crumb: Schema.String, page: Props.Element },
  (props) => (
    <div>
      <nav aria-label="Breadcrumb">
        <a href={props.issues.href} onClick={props.issues.onClick}>
          Issues
        </a>
        <span>{props.crumb}</span>
      </nav>
      {props.page}
    </div>
  ),
)

export const ListBodyView = View.make(
  "ListBodyView",
  {
    state: Schema.String,
    label: Schema.String,
    assignee: Schema.String,
    onState: Props.Callback(Schema.String),
    onLabel: Props.Callback(Schema.String),
    onAssignee: Props.Callback(Schema.String),
    count: Props.Reactive(Schema.String),
    list: Props.Element,
    empty: Props.Reactive(Schema.String),
  },
  (props) => (
    <section>
      <form aria-label="Filters">
        <select
          aria-label="State"
          onChange={(event) => props.onState(event.currentTarget.value)}
        >
          <option value="open" selected={props.state === "open"}>
            Open
          </option>
          <option value="closed" selected={props.state === "closed"}>
            Closed
          </option>
          <option value="all" selected={props.state === "all"}>
            All
          </option>
        </select>
        <select
          aria-label="Label"
          onChange={(event) => props.onLabel(event.currentTarget.value)}
        >
          <option value="" selected={props.label === ""}>
            Any label
          </option>
          <option value="bug" selected={props.label === "bug"}>
            bug
          </option>
          <option value="feature" selected={props.label === "feature"}>
            feature
          </option>
          <option value="docs" selected={props.label === "docs"}>
            docs
          </option>
        </select>
        <select
          aria-label="Assignee"
          onChange={(event) => props.onAssignee(event.currentTarget.value)}
        >
          <option value="" selected={props.assignee === ""}>
            Anyone
          </option>
          <option value="ada" selected={props.assignee === "ada"}>
            Ada
          </option>
          <option value="grace" selected={props.assignee === "grace"}>
            Grace
          </option>
          <option value="alan" selected={props.assignee === "alan"}>
            Alan
          </option>
          <option value="none" selected={props.assignee === "none"}>
            Unassigned
          </option>
        </select>
      </form>
      <p role="status" aria-label="Issue count">
        {props.count}
      </p>
      {props.list}
      <p>{props.empty}</p>
    </section>
  ),
)

export const IssueListView = View.make(
  "IssueListView",
  { rows: Props.Element },
  (props) => <ul aria-label="Issues">{props.rows}</ul>,
)

export const IssueRowView = View.make(
  "IssueRowView",
  {
    number: Schema.String,
    title: Props.Reactive(Schema.String),
    link: Router.Link,
    state: Props.Reactive(Schema.String),
    label: Props.Reactive(Schema.String),
    assignee: Props.Reactive(Schema.String),
  },
  (props) => (
    <li>
      <span>{props.number}</span>{" "}
      <a href={props.link.href} onClick={props.link.onClick}>
        {props.title}
      </a>{" "}
      <span>{props.state}</span> <span>{props.label}</span> <span>{props.assignee}</span>
    </li>
  ),
)

export const LoadingIssueView = View.make("LoadingIssueView", {}, () => (
  <p>Loading issue…</p>
))

export const IssueNotFoundView = View.make("IssueNotFoundView", {}, () => (
  <h2>Issue not found</h2>
))

export const IssueContentView = View.make(
  "IssueContentView",
  { loading: Props.Element, notFound: Props.Element, body: Props.Element },
  (props) => (
    <div>
      {props.loading}
      {props.notFound}
      {props.body}
    </div>
  ),
)

export const IssueBodyView = View.make(
  "IssueBodyView",
  {
    title: Props.Reactive(Schema.String),
    state: Props.Reactive(Schema.String),
    labelText: Props.Reactive(Schema.String),
    assigneeText: Props.Reactive(Schema.String),
    parent: Props.Element,
    button: Props.Element,
    alert: Props.Element,
    subTasks: Props.Element,
    noSubTasks: Props.Element,
    comments: Props.Element,
    noComments: Props.Element,
    commentForm: Props.Element,
    commentAlert: Props.Element,
  },
  (props) => (
    <section>
      <h2>{props.title}</h2>
      <p role="status" aria-label="Issue state">
        {props.state}
      </p>
      <p>{props.labelText}</p>
      <p>{props.assigneeText}</p>
      {props.parent}
      {props.button}
      {props.alert}
      <h3>Sub-tasks</h3>
      {props.subTasks}
      {props.noSubTasks}
      <h3>Comments</h3>
      {props.comments}
      {props.noComments}
      {props.commentForm}
      {props.commentAlert}
    </section>
  ),
)

export const ParentLinkView = View.make(
  "ParentLinkView",
  { title: Props.Reactive(Schema.String), link: Router.Link },
  (props) => (
    <p>
      Sub-task of{" "}
      <a href={props.link.href} onClick={props.link.onClick}>
        {props.title}
      </a>
    </p>
  ),
)

export const SubTasksListView = View.make(
  "SubTasksListView",
  { rows: Props.Element },
  (props) => <ul aria-label="Sub-tasks">{props.rows}</ul>,
)

export const SubTaskItemView = View.make(
  "SubTaskItemView",
  {
    title: Props.Reactive(Schema.String),
    state: Props.Reactive(Schema.String),
    link: Router.Link,
  },
  (props) => (
    <li>
      <a href={props.link.href} onClick={props.link.onClick}>
        {props.title}
      </a>{" "}
      <span>{props.state}</span>
    </li>
  ),
)

export const CommentsListView = View.make(
  "CommentsListView",
  { rows: Props.Element },
  (props) => <ul aria-label="Comments">{props.rows}</ul>,
)

export const CommentItemView = View.make(
  "CommentItemView",
  { text: Props.Reactive(Schema.String) },
  (props) => <li>{props.text}</li>,
)

export const StateButtonView = View.make(
  "StateButtonView",
  {
    label: Props.Reactive(Schema.String),
    busy: Props.Reactive(Schema.Boolean),
    onClick: Props.Action,
  },
  (props) => (
    <button disabled={props.busy} onClick={props.onClick}>
      {props.label}
    </button>
  ),
)

export const CommentFormView = View.make(
  "CommentFormView",
  {
    text: Props.Reactive(Schema.String),
    busy: Props.Reactive(Schema.Boolean),
    onDraft: Props.Callback(Schema.String),
    onPost: Props.Action,
  },
  (props) => (
    <form aria-label="Add comment" onSubmit={Events.prevent(props.onPost)}>
      <textarea
        aria-label="Comment"
        value={props.text}
        onInput={(event) => props.onDraft(event.currentTarget.value)}
      />
      <button disabled={props.busy}>Post comment</button>
    </form>
  ),
)
