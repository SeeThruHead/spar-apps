import { Effect, Schema } from "effect"
import { Store } from "spar"
import { InviteRole, Person, initialPeople } from "./domain.ts"
import { ShareServer } from "./server/Server.ts"

const State = Schema.Struct({
  people: Schema.Array(Person),
  starred: Schema.Boolean,
  open: Schema.Boolean,
  email: Schema.String,
  role: InviteRole,
  phase: Schema.Literals(["idle", "inviting"]),
  removing: Schema.Array(Schema.String),
  error: Schema.String,
  notice: Schema.String,
})

type State = typeof State.Type

const initialState: State = {
  people: initialPeople,
  starred: false,
  open: false,
  email: "",
  role: "Viewer",
  phase: "idle",
  removing: [],
  error: "",
  notice: "",
}

const roles: ReadonlyArray<InviteRole> = ["Viewer", "Commenter", "Editor"]

const roleFrom = (value: string, fallback: InviteRole): InviteRole =>
  roles.find((role) => role === value) ?? fallback

const isEmail = (email: string): boolean => email.includes("@")

const counted = (state: State): string =>
  state.people.length === 1
    ? "1 person has access"
    : `${state.people.length} people have access`

const started = (state: State): State =>
  isEmail(state.email.trim())
    ? { ...state, phase: "inviting", error: "", notice: "" }
    : { ...state, error: "Enter an email address with @", notice: "" }

const whileInviting =
  (reason: string) =>
  (state: State): string | null =>
    state.phase === "inviting" ? reason : null

export class ShareStore extends Store.Tag<ShareStore>()("share/ShareStore", {
  state: State,
  initialState,
  actions: {
    starToggled: Store.action(
      Schema.Void,
      (state: State): State => ({ ...state, starred: !state.starred }),
    ),
    opened: Store.action(
      Schema.Void,
      (state: State): State => ({
        ...state,
        open: true,
        email: "",
        role: "Viewer",
        error: "",
        notice: "",
      }),
    ),
    closed: Store.action(
      Schema.Void,
      (state: State): State => ({ ...state, open: false }),
      whileInviting("Waiting for the server"),
    ),
    emailChanged: Store.action(
      Schema.String,
      (state: State, email: string): State => ({ ...state, email }),
    ),
    roleChanged: Store.action(
      Schema.String,
      (state: State, value: string): State => ({ ...state, role: roleFrom(value, state.role) }),
    ),
    inviteClicked: Store.action(
      Schema.Void,
      (state: State): State => started(state),
      whileInviting("An invitation is already being sent"),
    ),
    inviteSucceeded: Store.action(
      Schema.Struct({ email: Schema.String, role: InviteRole }),
      (state: State, { email, role }): State => ({
        ...state,
        people: [...state.people, { email, role }],
        email: "",
        role: "Viewer",
        phase: "idle",
        error: "",
        notice: `Invited ${email} as ${role}`,
      }),
    ),
    inviteFailed: Store.action(
      Schema.String,
      (state: State, error: string): State => ({ ...state, phase: "idle", error }),
    ),
    removeClicked: Store.action(
      Schema.String,
      (state: State, email: string): State => ({
        ...state,
        removing: [...state.removing, email],
      }),
      (state, email) => (state.removing.includes(email) ? "Already being removed" : null),
    ),
    removed: Store.action(
      Schema.String,
      (state: State, email: string): State => ({
        ...state,
        people: state.people.filter((person) => person.email !== email),
        removing: state.removing.filter((other) => other !== email),
        notice: `Removed ${email}`,
      }),
    ),
  },
  selectors: {
    people: Store.selector(Schema.Array(Person), (state: State) => state.people),
    count: Store.selector(Schema.String, counted),
    starred: Store.selector(Schema.Boolean, (state: State) => state.starred),
    open: Store.selector(Schema.Boolean, (state: State) => state.open),
    email: Store.selector(Schema.String, (state: State) => state.email),
    role: Store.selector(Schema.String, (state: State) => state.role),
    busy: Store.selector(Schema.Boolean, (state: State) => state.phase === "inviting"),
    removing: Store.selector(Schema.Array(Schema.String), (state: State) => state.removing),
    error: Store.selector(Schema.String, (state: State) => state.error),
    notice: Store.selector(Schema.String, (state: State) => state.notice),
  },
}) {}

export const sendsInvite = Store.after(
  ShareStore.actions.inviteClicked,
  Effect.fnUntraced(function* (_payload, state: State, send) {
    const email = state.email.trim()

    if (!isEmail(email)) return

    const server = yield* ShareServer

    yield* Effect.matchEffect(server.invite(email, state.role), {
      onFailure: (problem) => send(ShareStore.actions.inviteFailed, problem.message),
      onSuccess: () => send(ShareStore.actions.inviteSucceeded, { email, role: state.role }),
    })
  }),
)

export const sendsRemoval = Store.after(
  ShareStore.actions.removeClicked,
  Effect.fnUntraced(function* (email, _state: State, send) {
    const server = yield* ShareServer

    yield* server.remove(email)
    yield* send(ShareStore.actions.removed, email)
  }),
)
