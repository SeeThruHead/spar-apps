import { Schema } from "effect"

export const Post = Schema.Struct({
  id: Schema.Int,
  title: Schema.String,
  body: Schema.String,
})

export type Post = typeof Post.Type

export const Page = Schema.Struct({
  posts: Schema.Array(Post),
  hasMore: Schema.Boolean,
})

export type Page = typeof Page.Type
