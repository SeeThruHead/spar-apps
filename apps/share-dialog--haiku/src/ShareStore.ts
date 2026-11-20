import { Effect, Schema } from "effect"
import { Store } from "spar"
import { Invitable, Notice, Person, startingPeople } from "./model.ts"
import { Sharing } from "./server/Sharing.ts"

const Answered = Schema.Struct({
  email: Schema.String,
  role: Invitable,
  refusal: Schema.NullOr(Schema.String),
})

const State = Schema.Struct({
  people: Schema.Array(Person),
  panelOpen: Schema.Boolean,
  email: Schema.String,
  role: Invitable,
  busy: Schema.Boolean,
  removing: Schema.Array(Schema.String),
  notice: Schema.NullOr(Notice),
})

type State = typeof State.Type

const initialState: State = {
  people: startingPeople,
  panelOpen: false,
  email: "",
  role: "Viewer",
  busy: false,
  removing: [],
  notice: null,
}

const invitableOf = (value: string): Invitable =>
  value === "Commenter" ? "Commenter" : value === "Editor" ? "Editor" : "Viewer"

const accessOf = (count: number): string =>
  count === 1 ? "1 person has access" : `${count} people have access`

export class ShareStore extends Store.Tag<ShareStore>()("share-dialog/Share", {
  state: State,
  initialState,
  actions: {
    shareOpened: Store.action(
      Schema.Void,
      (state: State): State => ({
        ...state,
        panelOpen: true,
        email: "",
        role: "Viewer",
        notice: null,
      }),
    ),
    shareClosed: Store.action(
      Schema.Void,
      (state: State): State => ({ ...state, panelOpen: false }),
    ),
    emailTyped: Store.action(
      Schema.String,
      (state: State, email: string): State => ({ ...state, email }),
    ),
    roleChosen: Store.action(
      Schema.String,
      (state: State, value: string): State => ({ ...state, role: invitableOf(value) }),
    ),
    inviteRequested: Store.action(
      Schema.Void,
      (state: State): State => ({ ...state, notice: null }),
      (state: State): string | null =>
        state.busy ? "An invitation is already being sent" : null,
    ),
    invalidEmailGiven: Store.action(
      Schema.Void,
      (state: State): State => ({
        ...state,
        notice: { kind: "alert", text: "Enter an email address with @" },
      }),
    ),
    inviteStarted: Store.action(
      Schema.Struct({ email: Schema.String, role: Invitable }),
      (state: State): State => ({ ...state, busy: true }),
    ),
    answered: Store.action(
      Answered,
      (state: State, answer: typeof Answered.Type): State =>
        answer.refusal === null
          ? {
              ...state,
              busy: false,
              email: "",
              role: "Viewer",
              people: [...state.people, { email: answer.email, role: answer.role }],
              notice: { kind: "status", text: `Invited ${answer.email} as ${answer.role}` },
            }
          : { ...state, busy: false, notice: { kind: "alert", text: answer.refusal } },
    ),
    removeRequested: Store.action(
      Schema.String,
      (state: State, email: string): State => ({
        ...state,
        removing: [...state.removing, email],
      }),
      (state: State, email: string): string | null =>
        state.removing.includes(email) ? "This person is already being removed" : null,
    ),
    removed: Store.action(
      Schema.String,
      (state: State, email: string): State => ({
        ...state,
        people: state.people.filter((person) => person.email !== email),
        removing: state.removing.filter((other) => other !== email),
        notice: { kind: "status", text: `Removed ${email}` },
      }),
    ),
  },
  selectors: {
    panelOpen: Store.selector(Schema.Boolean, (state: State) => state.panelOpen),
    people: Store.selector(Schema.Array(Person), (state: State) => state.people),
    removing: Store.selector(Schema.Array(Schema.String), (state: State) => state.removing),
    email: Store.selector(Schema.String, (state: State) => state.email),
    role: Store.selector(Schema.String, (state: State) => state.role),
    busy: Store.selector(Schema.Boolean, (state: State) => state.busy),
    notice: Store.selector(Schema.NullOr(Notice), (state: State) => state.notice),
    access: Store.selector(Schema.String, (state: State) => accessOf(state.people.length)),
  },
}) {}

export const shareReactions = [
  Store.after(
    ShareStore.actions.inviteRequested,
    Effect.fnUntraced(function* (_payload, state: State, send) {
      const email = state.email.trim()

      if (email.includes("@")) {
        yield* send(ShareStore.actions.inviteStarted, { email, role: state.role })
      } else {
        yield* send(ShareStore.actions.invalidEmailGiven, undefined)
      }
    }),
  ),
  Store.after(
    ShareStore.actions.inviteStarted,
    Effect.fnUntraced(function* (invite, _state: State, send) {
      const sharing = yield* Sharing
      const answer = yield* sharing.invite(invite.email, invite.role)

      yield* send(ShareStore.actions.answered, {
        email: invite.email,
        role: invite.role,
        refusal: answer.refusal,
      })
    }),
  ),
  Store.after(
    ShareStore.actions.removeRequested,
    Effect.fnUntraced(function* (email, _state: State, send) {
      const sharing = yield* Sharing

      yield* sharing.remove(email)
      yield* send(ShareStore.actions.removed, email)
    }),
  ),
]
