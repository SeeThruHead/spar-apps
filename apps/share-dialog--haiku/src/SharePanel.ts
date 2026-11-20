import { Effect, Schema, pipe } from "effect"
import { Props, Reactive, View } from "spar"
import { Person } from "./model.ts"
import { SharePanelView, PersonRowView, RemoveButtonView, NoticeView } from "./SharePanelView.tsx"
import { ShareStore } from "./ShareStore.ts"

const RemoveButton = View.taking(
  { email: Schema.String },
  Effect.fnUntraced(function* ({ email }) {
    const store = yield* ShareStore

    return {
      email,
      removing: Reactive.map(store.select.removing, (list) => list.includes(email)),
      onRemove: store.commands.removeRequested(email),
    }
  }),
)(RemoveButtonView)

const PersonRow = View.taking(
  { person: Props.Reactive(Person), email: Schema.String },
  Effect.fnUntraced(function* ({ person, email }) {
    const remove = yield* pipe(
      Reactive.map(person, (now) => now.role !== "Owner"),
      Reactive.when(RemoveButton, { email }),
    )

    return {
      email,
      role: Reactive.map(person, (now): string => now.role),
      remove,
    }
  }),
)(PersonRowView)

const NoticeLine = View.taking(
  { kind: Schema.Literals(["alert", "status"]) },
  Effect.fnUntraced(function* ({ kind }) {
    const store = yield* ShareStore

    return {
      role: kind,
      text: Reactive.map(store.select.notice, (notice): string => notice?.text ?? ""),
    }
  }),
)(NoticeView)

export const SharePanel = View.connect(
  Effect.fnUntraced(function* () {
    const store = yield* ShareStore

    const alert = yield* pipe(
      Reactive.map(store.select.notice, (notice) => notice?.kind === "alert"),
      Reactive.when(NoticeLine, { kind: "alert" }),
    )

    const status = yield* pipe(
      Reactive.map(store.select.notice, (notice) => notice?.kind === "status"),
      Reactive.when(NoticeLine, { kind: "status" }),
    )

    const rows = yield* pipe(
      store.select.people,
      Reactive.mapBy(
        (person: Person) => person.email,
        PersonRow,
        (person, email) => ({ person, email }),
      ),
    )

    return {
      email: store.select.email,
      role: store.select.role,
      busy: store.select.busy,
      onEmail: store.commands.emailTyped,
      onRole: store.commands.roleChosen,
      onInvite: store.commands.inviteRequested(),
      onClose: store.commands.shareClosed(),
      alert,
      status,
      rows,
    }
  }),
)(SharePanelView)
