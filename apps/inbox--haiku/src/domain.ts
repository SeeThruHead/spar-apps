import { Schema } from "effect"

export const Folder = Schema.Literals(["Inbox", "Archive"])

export type Folder = typeof Folder.Type

export const Message = Schema.Struct({
  id: Schema.Int,
  from: Schema.String,
  subject: Schema.String,
  body: Schema.String,
  folder: Folder,
  read: Schema.Boolean,
})

export type Message = typeof Message.Type

export class MailUnavailable extends Schema.TaggedError<
  MailUnavailable,
  { readonly brand: unique symbol }
>()("MailUnavailable", {}) {
  override get message() {
    return "The mail server did not answer."
  }
}

export const startingMessages: ReadonlyArray<Message> = [
  {
    id: 1,
    from: "Ada Lovelace",
    subject: "Engine notes",
    body: "The analytical engine draft is attached.",
    folder: "Inbox",
    read: false,
  },
  {
    id: 2,
    from: "Grace Hopper",
    subject: "Compiler meeting",
    body: "Can we move the meeting to Thursday?",
    folder: "Inbox",
    read: false,
  },
  {
    id: 3,
    from: "Alan Turing",
    subject: "Lunch on Friday",
    body: "Shall we try the new place on Friday?",
    folder: "Inbox",
    read: true,
  },
  {
    id: 4,
    from: "Katherine Johnson",
    subject: "Trajectory figures",
    body: "The figures for the launch are checked.",
    folder: "Archive",
    read: false,
  },
  {
    id: 5,
    from: "Edsger Dijkstra",
    subject: "Old thread",
    body: "Closing this thread.",
    folder: "Archive",
    read: true,
  },
]
