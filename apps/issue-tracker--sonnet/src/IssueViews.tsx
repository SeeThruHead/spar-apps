import { Schema } from "effect"
import { Events, Props, Router, View } from "spar"

export const AlertView = View.make("AlertView", { text: Props.Reactive(Schema.String) }, (props) => (
  <p role="alert">{props.text}</p>
))

export const IssueLoadingView = View.make("IssueLoadingView", {}, () => <p>Loading issue…</p>)

export const IssueMissingView = View.make("IssueMissingView", {}, () => (
  <h2>Issue not found</h2>
))

export const NoSubtasksView = View.make("NoSubtasksView", {}, () => <p>No sub-tasks.</p>)

export const NoCommentsView = View.make("NoCommentsView", {}, () => <p>No comments yet.</p>)

export const SubtaskListView = View.make("SubtaskListView", { rows: Props.Element }, (props) => (
  <ul aria-label="Sub-tasks">{props.rows}</ul>
))

export const CommentListView = View.make("CommentListView", { rows: Props.Element }, (props) => (
  <ul aria-label="Comments">{props.rows}</ul>
))

export const CommentRowView = View.make(
  "CommentRowView",
  { text: Props.Reactive(Schema.String) },
  (props) => <li>{props.text}</li>,
)

export const SubtaskRowView = View.make(
  "SubtaskRowView",
  { link: Router.Link, title: Props.Reactive(Schema.String), state: Props.Reactive(Schema.String) },
  (props) => (
    <li>
      <a href={props.link.href} onClick={props.link.onClick}>
        {props.title}
      </a>{" "}
      <span>{props.state}</span>
    </li>
  ),
)

export const ParentLinkView = View.make(
  "ParentLinkView",
  { link: Router.Link, title: Props.Reactive(Schema.String) },
  (props) => (
    <p>
      Sub-task of{" "}
      <a href={props.link.href} onClick={props.link.onClick}>
        {props.title}
      </a>
    </p>
  ),
)

export const IssueFoundView = View.make(
  "IssueFoundView",
  {
    title: Props.Reactive(Schema.String),
    stateText: Props.Reactive(Schema.String),
    label: Props.Reactive(Schema.String),
    assignee: Props.Reactive(Schema.String),
    parent: Props.Element,
    buttonLabel: Props.Reactive(Schema.String),
    busy: Props.Reactive(Schema.Boolean),
    onToggle: Props.Action,
    stateAlert: Props.Element,
    subList: Props.Element,
    subNone: Props.Element,
    commentList: Props.Element,
    commentNone: Props.Element,
    commentAlert: Props.Element,
    draft: Props.Reactive(Schema.String),
    onDraft: Props.Callback(Schema.String),
    posting: Props.Reactive(Schema.Boolean),
    onPost: Props.Action,
  },
  (props) => (
    <article>
      <h2>{props.title}</h2>
      <p role="status" aria-label="Issue state">
        {props.stateText}
      </p>
      <p>{props.label}</p>
      <p>{props.assignee}</p>
      {props.parent}
      <button type="button" disabled={props.busy} onClick={props.onToggle}>
        {props.buttonLabel}
      </button>
      {props.stateAlert}
      <h3>Sub-tasks</h3>
      {props.subList}
      {props.subNone}
      <h3>Comments</h3>
      {props.commentList}
      {props.commentNone}
      <form aria-label="Add comment" onSubmit={Events.prevent(props.onPost)}>
        <span>Comment</span>{" "}
        <textarea
          aria-label="Comment"
          value={props.draft}
          onInput={(event) => props.onDraft(event.currentTarget.value)}
        />
        <button type="submit" disabled={props.posting}>
          Post comment
        </button>
        {props.commentAlert}
      </form>
    </article>
  ),
)

export const IssuePageView = View.make(
  "IssuePageView",
  {
    breadcrumb: Props.Element,
    loading: Props.Element,
    missing: Props.Element,
    found: Props.Element,
  },
  (props) => (
    <section>
      {props.breadcrumb}
      {props.loading}
      {props.missing}
      {props.found}
    </section>
  ),
)
