import { Schema } from "effect"

export const Photo = Schema.Struct({
  id: Schema.Finite,
  title: Schema.String,
  likes: Schema.Finite,
  liked: Schema.Boolean,
})

export type Photo = typeof Photo.Type

export const catalog: ReadonlyArray<Photo> = [
  { id: 1, title: "Harbor at dawn", likes: 12, liked: false },
  { id: 2, title: "Mountain lake", likes: 30, liked: false },
  { id: 3, title: "City lights", likes: 7, liked: false },
  { id: 4, title: "Desert road", likes: 0, liked: false },
  { id: 5, title: "Forest path", likes: 19, liked: false },
  { id: 6, title: "Snowy owl", likes: 41, liked: false },
]
