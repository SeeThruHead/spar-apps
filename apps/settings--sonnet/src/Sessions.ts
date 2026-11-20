import { Effect, Schema, pipe } from "effect"
import { Props, Reactive, View } from "spar"
import { Dialog } from "@spar/ui"
import { Session } from "./domain.ts"
import { SessionsQuery } from "./queries.ts"
import { SettingsStore } from "./SettingsStore.ts"
import {
  RevokeButtonView,
  RevokeContentView,
  SessionRowView,
  SessionsPageView,
} from "./SessionsView.tsx"

const RevokeButton = View.taking(
  { label: Schema.String, onClick: Props.Action },
  (outer) => Effect.succeed(outer),
)(RevokeButtonView)

const RevokeContent = View.taking(
  {
    text: Props.Reactive(Schema.String),
    busy: Props.Reactive(Schema.Boolean),
    onRevoke: Props.Action,
    onCancel: Props.Action,
  },
  (outer) => Effect.succeed(outer),
)(RevokeContentView)

const SessionRow = View.taking(
  { session: Props.Reactive(Session) },
  Effect.fnUntraced(function* ({ session }) {
    const store = yield* SettingsStore
    const first = yield* session.get

    return {
      device: Reactive.map(session, (now) => now.device),
      place: Reactive.map(session, (now) => now.place),
      note: Reactive.map(session, (now) => now.note),
      button: yield* pipe(
        Reactive.map(session, (now) => now.note !== "This device"),
        Reactive.when(RevokeButton, {
          label: `Revoke ${first.device}`,
          onClick: store.commands.revokeAsked({ id: first.id, device: first.device }),
        }),
      ),
    }
  }),
)(SessionRowView)

export const SessionsPage = View.connect(
  Effect.fnUntraced(function* () {
    const store = yield* SettingsStore
    const sessions = yield* SessionsQuery.ask()

    yield* store.commands.pageOpened("sessions")

    const both = yield* Reactive.zip(sessions.value, store.select.revoked)
    const visible = Reactive.map(both, ([all, gone]) =>
      (all ?? []).filter((session) => !gone.includes(session.id)),
    )

    return {
      count: Reactive.map(visible, (list) => String(list.length)),
      rows: yield* pipe(
        visible,
        Reactive.mapBy(
          (session: Session) => session.id,
          SessionRow,
          (session) => ({ session }),
        ),
      ),
      dialog: yield* pipe(
        store.select.revokeOpen,
        Reactive.when(
          Dialog(
            { id: "revoke", title: "Revoke session" },
            View.child(RevokeContent, {
              text: store.select.revokeText,
              busy: store.select.revoking,
              onRevoke: store.commands.revokeConfirmed(),
              onCancel: store.commands.revokeCancelled(),
            }),
          ),
          { onClose: store.commands.revokeCancelled() },
        ),
      ),
    }
  }),
)(SessionsPageView)
