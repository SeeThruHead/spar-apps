import { Schema } from "effect"

export class ServerUnreachable extends Schema.TaggedError<
  ServerUnreachable,
  { readonly brand: unique symbol }
>()("ServerUnreachable", {}) {
  override get message() {
    return "The server did not answer."
  }
}

export const IssueState = Schema.Literals(["open", "closed"])

export type IssueState = typeof IssueState.Type

export const Issue = Schema.Struct({
  project: Schema.String,
  id: Schema.Int,
  title: Schema.String,
  state: IssueState,
  label: Schema.String,
  assignee: Schema.NullOr(Schema.String),
})

export type Issue = typeof Issue.Type

export const Comment = Schema.Struct({ author: Schema.String, body: Schema.String })

export type Comment = typeof Comment.Type

export const SubTask = Schema.Struct({ id: Schema.Int, title: Schema.String, state: IssueState })

export type SubTask = typeof SubTask.Type

export const Parent = Schema.Struct({ id: Schema.Int, title: Schema.String })

export type Parent = typeof Parent.Type

export const IssueDetail = Schema.Struct({
  issue: Issue,
  comments: Schema.Array(Comment),
  subtasks: Schema.Array(SubTask),
  parent: Schema.NullOr(Parent),
})

export type IssueDetail = typeof IssueDetail.Type
