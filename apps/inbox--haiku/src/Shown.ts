import type { Folder, Message } from "./domain.ts"
import type { MailState } from "./MailStore.ts"

export type Shown = {
  readonly id: number
  readonly from: string
  readonly subject: string
  readonly folder: Folder
  readonly unread: boolean
}

const folderOf = (message: Message, state: MailState): Folder => {
  const pending = state.waiting.findLast((change) => change.id === message.id)

  return pending === undefined ? message.folder : pending.folder
}

export const shownAll = (
  messages: ReadonlyArray<Message>,
  state: MailState,
): ReadonlyArray<Shown> =>
  messages.map((message) => ({
    id: message.id,
    from: message.from,
    subject: message.subject,
    folder: folderOf(message, state),
    unread: !message.read && !state.reads.includes(message.id),
  }))

export const unreadIn = (all: ReadonlyArray<Shown>, folder: Folder): number =>
  all.filter((item) => item.folder === folder && item.unread).length
