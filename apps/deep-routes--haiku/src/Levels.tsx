import { Effect, Option, Schema } from "effect"
import { AsyncResult } from "effect/reactivity"
import { Reactive, Router, Show, compose, withEffectProps, withHandlers, withProps, withQuery } from "spar"
import {
  AuthorQuery,
  CompanyQuery,
  DepartmentQuery,
  DocumentQuery,
  MemberQuery,
  TeamQuery,
} from "./queries.ts"
import { departmentRoute, docRoute, memberRoute, teamRoute } from "./routes.ts"

type Answer<A> = AsyncResult.AsyncResult<A, string>

type Named = { readonly name: string }

type Written = { readonly title: string; readonly authorId: string }

const valueOf = <A,>(result: Answer<A>): A | null => Option.getOrNull(AsyncResult.value(result))

const loadingOf = <A,>(result: Answer<A>): boolean => Option.isNone(AsyncResult.value(result))

const loadedOf = <A,>(result: Answer<A>): boolean => Option.isSome(AsyncResult.value(result))

const nameOf = (result: Answer<Named>): string => valueOf(result)?.name ?? ""

const titleOf = (result: Answer<Written>): string => valueOf(result)?.title ?? ""

const authorIdOf = (result: Answer<Written>): Option.Option<string> =>
  Option.fromNullishOr(valueOf(result)?.authorId)

const levelState = <A,>(result: Reactive.Reactive<Answer<A>>, label: (value: Answer<A>) => string) => ({
  loading: Reactive.map(result, loadingOf),
  loaded: Reactive.map(result, loadedOf),
  label: Reactive.map(result, label),
})

export const CompanyLevel = compose(
  withProps({ company: Schema.String }),
  withQuery("level", CompanyQuery, (props) => props.company),
  withEffectProps((props: { readonly company: string }) =>
    Effect.map(Effect.service(Router.Router), (router) => ({
      next: router.link(departmentRoute, { company: props.company, department: "eng" }),
    })),
  ),
  withHandlers((props) => levelState(props.level.result, nameOf)),
)((props) => (
  <div>
    <Show when={props.loading}>
      <p role="status">Loading</p>
    </Show>
    <Show when={props.loaded}>
      <h2>{props.label}</h2>
    </Show>
    <a href={props.next.href} onClick={props.next.onClick}>
      Engineering
    </a>
  </div>
))

export const DepartmentLevel = compose(
  withProps({ company: Schema.String, department: Schema.String }),
  withQuery("level", DepartmentQuery, (props) => props.department),
  withEffectProps((props: { readonly company: string; readonly department: string }) =>
    Effect.map(Effect.service(Router.Router), (router) => ({
      next: router.link(teamRoute, {
        company: props.company,
        department: props.department,
        team: "core",
      }),
    })),
  ),
  withHandlers((props) => levelState(props.level.result, nameOf)),
)((props) => (
  <div>
    <Show when={props.loading}>
      <p role="status">Loading</p>
    </Show>
    <Show when={props.loaded}>
      <h2>{props.label}</h2>
    </Show>
    <a href={props.next.href} onClick={props.next.onClick}>
      Core team
    </a>
  </div>
))

export const TeamLevel = compose(
  withProps({ company: Schema.String, department: Schema.String, team: Schema.String }),
  withQuery("level", TeamQuery, (props) => props.team),
  withEffectProps(
    (props: { readonly company: string; readonly department: string; readonly team: string }) =>
      Effect.map(Effect.service(Router.Router), (router) => ({
        next: router.link(memberRoute, {
          company: props.company,
          department: props.department,
          team: props.team,
          member: "ada",
        }),
      })),
  ),
  withHandlers((props) => levelState(props.level.result, nameOf)),
)((props) => (
  <div>
    <Show when={props.loading}>
      <p role="status">Loading</p>
    </Show>
    <Show when={props.loaded}>
      <h2>{props.label}</h2>
    </Show>
    <a href={props.next.href} onClick={props.next.onClick}>
      Ada
    </a>
  </div>
))

export const MemberLevel = compose(
  withProps({
    company: Schema.String,
    department: Schema.String,
    team: Schema.String,
    member: Schema.String,
  }),
  withQuery("level", MemberQuery, (props) => props.member),
  withEffectProps(
    (props: {
      readonly company: string
      readonly department: string
      readonly team: string
      readonly member: string
    }) =>
      Effect.map(Effect.service(Router.Router), (router) => ({
        onboarding: router.link(docRoute, {
          company: props.company,
          department: props.department,
          team: props.team,
          member: props.member,
          doc: "onboarding",
        }),
        travel: router.link(docRoute, {
          company: props.company,
          department: props.department,
          team: props.team,
          member: props.member,
          doc: "travel",
        }),
      })),
  ),
  withHandlers((props) => levelState(props.level.result, nameOf)),
)((props) => (
  <div>
    <Show when={props.loading}>
      <p role="status">Loading</p>
    </Show>
    <Show when={props.loaded}>
      <h2>{props.label}</h2>
    </Show>
    <a href={props.onboarding.href} onClick={props.onboarding.onClick}>
      Onboarding
    </a>{" "}
    <a href={props.travel.href} onClick={props.travel.onClick}>
      Travel
    </a>
  </div>
))

export const DocumentLevel = compose(
  withProps({ doc: Schema.String }),
  withQuery("level", DocumentQuery, (props) => props.doc),
  withQuery("author", AuthorQuery, (props) => Reactive.map(props.level.result, authorIdOf)),
  withHandlers((props) => ({
    ...levelState(props.level.result, titleOf),
    authorName: Reactive.map(props.author.result, nameOf),
    authorKnown: Reactive.map(props.author.result, loadedOf),
    authorLoading: Reactive.map(props.author.result, loadingOf),
  })),
)((props) => (
  <div>
    <Show when={props.loading}>
      <p role="status">Loading</p>
    </Show>
    <Show when={props.loaded}>
      <h2>{props.label}</h2>
    </Show>
    <Show when={props.authorKnown}>
      <p>Written by {props.authorName}</p>
    </Show>
    <Show when={props.authorLoading}>
      <p role="status">Loading author</p>
    </Show>
  </div>
))
