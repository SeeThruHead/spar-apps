import { Effect, Schema, pipe } from "effect"
import { Props, Reactive, Router, View } from "spar"
import {
  AuthorView,
  CrumbView,
  HeadingView,
  OneLinkView,
  StatusView,
  TitleView,
  TwoLinksView,
  WrittenByView,
} from "./Views.tsx"

export const known = (found: unknown): boolean => found !== null && found !== undefined

const Status = View.taking({ label: Schema.String }, ({ label }) => Effect.succeed({ label }))(
  StatusView,
)

const Heading = View.taking({ text: Props.Reactive(Schema.String) }, ({ text }) =>
  Effect.succeed({ text }),
)(HeadingView)

const WrittenBy = View.taking({ text: Props.Reactive(Schema.String) }, ({ text }) =>
  Effect.succeed({ text }),
)(WrittenByView)

export const Title = View.taking(
  { text: Props.Reactive(Schema.String), ready: Props.Reactive(Schema.Boolean) },
  Effect.fnUntraced(function* ({ text, ready }) {
    return {
      waiting: yield* pipe(
        Reactive.map(ready, (now) => !now),
        Reactive.when(Status, { label: "Loading" }),
      ),
      heading: yield* pipe(ready, Reactive.when(Heading, { text })),
    }
  }),
)(TitleView)

export const Author = View.taking(
  { text: Props.Reactive(Schema.String), ready: Props.Reactive(Schema.Boolean) },
  Effect.fnUntraced(function* ({ text, ready }) {
    return {
      waiting: yield* pipe(
        Reactive.map(ready, (now) => !now),
        Reactive.when(Status, { label: "Loading author" }),
      ),
      written: yield* pipe(ready, Reactive.when(WrittenBy, { text })),
    }
  }),
)(AuthorView)

export const OneLink = View.taking(
  { link: Router.Link, label: Schema.String },
  ({ link, label }) => Effect.succeed({ link, label }),
)(OneLinkView)

export const TwoLinks = View.taking(
  {
    link: Router.Link,
    label: Schema.String,
    other: Router.Link,
    otherLabel: Schema.String,
  },
  ({ link, label, other, otherLabel }) => Effect.succeed({ link, label, other, otherLabel }),
)(TwoLinksView)

export const Crumb = View.taking(
  { link: Router.Link, label: Schema.String },
  ({ link, label }) => Effect.succeed({ link, label }),
)(CrumbView)
