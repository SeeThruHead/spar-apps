import { Schema } from "effect"

export const PageEntry = Schema.Struct({
  id: Schema.String,
  title: Schema.String,
})

export type PageEntry = typeof PageEntry.Type

export const Space = Schema.Struct({
  id: Schema.String,
  name: Schema.String,
  pages: Schema.Array(PageEntry),
})

export type Space = typeof Space.Type

export const Page = Schema.Struct({
  id: Schema.String,
  title: Schema.String,
  body: Schema.String,
})

export type Page = typeof Page.Type

export const PageKey = Schema.Struct({
  space: Schema.String,
  page: Schema.String,
})

export type PageKey = typeof PageKey.Type

export const SpaceParams = Schema.Struct({
  space: Schema.String,
})

export const PageParams = Schema.Struct({
  space: Schema.String,
  page: Schema.String,
})
