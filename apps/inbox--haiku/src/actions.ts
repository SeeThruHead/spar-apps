import { Effect } from "effect"
import { compose, withHandlers, withStore } from "spar"
import type { Folder } from "./domain.ts"
import { MailStore } from "./MailStore.ts"
import { ViewStore } from "./ViewStore.ts"

export const withMailActions = compose(
  withStore(MailStore, (mail) => ({
    moveTo: (id: number, folder: Folder) => mail.commands.moved({ id, folder }),
  })),
  withStore(ViewStore, (view) => ({
    showToast: (id: number) => view.commands.toasted(id),
    hideToast: view.commands.toastHidden(),
  })),
  withHandlers((props) => ({
    archive: (id: number) => Effect.andThen(props.moveTo(id, "Archive"), props.showToast(id)),
    undo: (id: number) => Effect.andThen(props.moveTo(id, "Inbox"), props.hideToast),
  })),
)
