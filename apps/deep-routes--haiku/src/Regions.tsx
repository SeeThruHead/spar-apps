import { Effect, Option } from "effect"
import { Reactive, Router, Show, View, compose, withProps, withQuery } from "spar"
import {
  AuthorQuery,
  CompanyQuery,
  DepartmentQuery,
  DocumentQuery,
  MemberQuery,
  TeamQuery,
} from "./queries.ts"
import { Address, departmentRoute, documentRoute, memberRoute, teamRoute } from "./routes.ts"

const optional = (id: string): Reactive.Reactive<Option.Option<string>> =>
  Reactive.succeed(id === "" ? Option.none<string>() : Option.some(id))

export const DocumentRegion = compose(
  withProps({ address: Address }),
  withQuery("place", DocumentQuery, (props) => optional(props.address.doc)),
  withQuery("author", AuthorQuery, (props) =>
    Reactive.map(props.place.value, (found) => Option.fromNullishOr(found?.authorId)),
  ),
  (props) => Effect.succeed({ present: Reactive.succeed(props.address.doc !== "") }),
)((props) => (
  <Show when={props.present}>
    <section role="region" aria-label="Document">
      <Show when={Reactive.map(props.place.value, (found) => found === null)}>
        <p role="status">Loading</p>
      </Show>
      <Show when={Reactive.map(props.place.value, (found) => found !== null)}>
        <h2>{Reactive.map(props.place.value, (found) => found?.title ?? "")}</h2>
      </Show>
      <Show when={Reactive.map(props.author.value, (found) => found === null)}>
        <p role="status">Loading author</p>
      </Show>
      <Show when={Reactive.map(props.author.value, (found) => found !== null)}>
        <p>Written by {Reactive.map(props.author.value, (found) => found?.name ?? "")}</p>
      </Show>
    </section>
  </Show>
))

export const MemberRegion = compose(
  withProps({ address: Address }),
  withQuery("place", MemberQuery, (props) => optional(props.address.member)),
  Effect.fnUntraced(function* (props) {
    const router = yield* Router.Router
    const at = props.address

    return {
      present: Reactive.succeed(at.member !== ""),
      onboarding: router.link(documentRoute, { ...at, doc: "onboarding" }),
      travel: router.link(documentRoute, { ...at, doc: "travel" }),
      child: yield* View.child(DocumentRegion, { address: at }),
    }
  }),
)((props) => (
  <Show when={props.present}>
    <section role="region" aria-label="Member">
      <Show when={Reactive.map(props.place.value, (found) => found === null)}>
        <p role="status">Loading</p>
      </Show>
      <Show when={Reactive.map(props.place.value, (found) => found !== null)}>
        <h2>{Reactive.map(props.place.value, (found) => found?.name ?? "")}</h2>
      </Show>
      <p>
        <a href={props.onboarding.href} onClick={props.onboarding.onClick}>
          Onboarding
        </a>
      </p>
      <p>
        <a href={props.travel.href} onClick={props.travel.onClick}>
          Travel
        </a>
      </p>
      {props.child}
    </section>
  </Show>
))

export const TeamRegion = compose(
  withProps({ address: Address }),
  withQuery("place", TeamQuery, (props) => optional(props.address.team)),
  Effect.fnUntraced(function* (props) {
    const router = yield* Router.Router
    const at = props.address

    return {
      present: Reactive.succeed(at.team !== ""),
      ada: router.link(memberRoute, {
        company: at.company,
        department: at.department,
        team: at.team,
        member: "ada",
      }),
      child: yield* View.child(MemberRegion, { address: at }),
    }
  }),
)((props) => (
  <Show when={props.present}>
    <section role="region" aria-label="Team">
      <Show when={Reactive.map(props.place.value, (found) => found === null)}>
        <p role="status">Loading</p>
      </Show>
      <Show when={Reactive.map(props.place.value, (found) => found !== null)}>
        <h2>{Reactive.map(props.place.value, (found) => found?.name ?? "")}</h2>
      </Show>
      <a href={props.ada.href} onClick={props.ada.onClick}>
        Ada
      </a>
      {props.child}
    </section>
  </Show>
))

export const DepartmentRegion = compose(
  withProps({ address: Address }),
  withQuery("place", DepartmentQuery, (props) => optional(props.address.department)),
  Effect.fnUntraced(function* (props) {
    const router = yield* Router.Router
    const at = props.address

    return {
      present: Reactive.succeed(at.department !== ""),
      core: router.link(teamRoute, {
        company: at.company,
        department: at.department,
        team: "core",
      }),
      child: yield* View.child(TeamRegion, { address: at }),
    }
  }),
)((props) => (
  <Show when={props.present}>
    <section role="region" aria-label="Department">
      <Show when={Reactive.map(props.place.value, (found) => found === null)}>
        <p role="status">Loading</p>
      </Show>
      <Show when={Reactive.map(props.place.value, (found) => found !== null)}>
        <h2>{Reactive.map(props.place.value, (found) => found?.name ?? "")}</h2>
      </Show>
      <a href={props.core.href} onClick={props.core.onClick}>
        Core team
      </a>
      {props.child}
    </section>
  </Show>
))

export const CompanyRegion = compose(
  withProps({ address: Address }),
  withQuery("place", CompanyQuery, (props) => optional(props.address.company)),
  Effect.fnUntraced(function* (props) {
    const router = yield* Router.Router
    const at = props.address

    return {
      engineering: router.link(departmentRoute, {
        company: at.company,
        department: "eng",
      }),
      child: yield* View.child(DepartmentRegion, { address: at }),
    }
  }),
)((props) => (
  <section role="region" aria-label="Company">
    <Show when={Reactive.map(props.place.value, (found) => found === null)}>
      <p role="status">Loading</p>
    </Show>
    <Show when={Reactive.map(props.place.value, (found) => found !== null)}>
      <h2>{Reactive.map(props.place.value, (found) => found?.name ?? "")}</h2>
    </Show>
    <a href={props.engineering.href} onClick={props.engineering.onClick}>
      Engineering
    </a>
    {props.child}
  </section>
))
