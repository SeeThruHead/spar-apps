import { Effect, pipe } from "effect"
import { Props, Reactive, View } from "spar"
import { Person as PersonSchema } from "./domain.ts"
import type { Person } from "./domain.ts"
import { ShareStore } from "./ShareStore.ts"
import {
  AlertView,
  NoticeView,
  PageView,
  PanelView,
  PersonRowView,
  RemoveButtonView,
} from "./ShareView.tsx"

const RemoveButton = View.taking(
  { email: PersonSchema.fields.email },
  Effect.fnUntraced(function* ({ email }) {
    const store = yield* ShareStore

    return {
      label: `Remove ${email}`,
      busy: Reactive.map(store.select.removing, (removing) => removing.includes(email)),
      onRemove: store.commands.removeClicked(email),
    }
  }),
)(RemoveButtonView)

const PersonRow = View.taking(
  { person: Props.Reactive(PersonSchema), email: PersonSchema.fields.email },
  Effect.fnUntraced(function* ({ person, email }) {
    return {
      email,
      role: Reactive.map(person, (now) => now.role),
      action: yield* pipe(
        Reactive.map(person, (now) => now.role !== "Owner"),
        Reactive.when(RemoveButton, { email }),
      ),
    }
  }),
)(PersonRowView)

const Alert = View.connect(
  Effect.fnUntraced(function* () {
    const store = yield* ShareStore

    return { text: store.select.error }
  }),
)(AlertView)

const Notice = View.connect(
  Effect.fnUntraced(function* () {
    const store = yield* ShareStore

    return { text: store.select.notice }
  }),
)(NoticeView)

const Panel = View.connect(
  Effect.fnUntraced(function* () {
    const store = yield* ShareStore

    return {
      email: store.select.email,
      viewer: Reactive.map(store.select.role, (role) => role === "Viewer"),
      commenter: Reactive.map(store.select.role, (role) => role === "Commenter"),
      editor: Reactive.map(store.select.role, (role) => role === "Editor"),
      busy: store.select.busy,
      alert: yield* pipe(
        Reactive.map(store.select.error, (error) => error !== ""),
        Reactive.when(Alert, {}),
      ),
      notice: yield* pipe(
        Reactive.map(store.select.notice, (notice) => notice !== ""),
        Reactive.when(Notice, {}),
      ),
      people: yield* pipe(
        store.select.people,
        Reactive.mapBy(
          (person: Person) => person.email,
          PersonRow,
          (person, email) => ({ person, email }),
        ),
      ),
      onEmail: store.commands.emailChanged,
      onRole: store.commands.roleChanged,
      onInvite: store.commands.inviteClicked(),
      onClose: store.commands.closed(),
    }
  }),
)(PanelView)

export const Page = View.connect(
  Effect.fnUntraced(function* () {
    const store = yield* ShareStore

    return {
      pressed: Reactive.map(store.select.starred, (starred) => (starred ? "true" : "false")),
      count: store.select.count,
      panel: yield* pipe(store.select.open, Reactive.when(Panel, {})),
      onStar: store.commands.starToggled(),
      onShare: store.commands.opened(),
    }
  }),
)(PageView)
