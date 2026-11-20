import { Effect, Schema } from "effect"
import { Store } from "spar"
import { Server } from "./server/Server.ts"

export const Photo = Schema.Struct({
  id: Schema.String,
  title: Schema.String,
  likes: Schema.Finite,
  liked: Schema.Boolean,
})

export type Photo = typeof Photo.Type

const State = Schema.Struct({ photos: Schema.Array(Photo) })

type State = typeof State.Type

const initialState: State = {
  photos: [
    { id: "1", title: "Harbor at dawn", likes: 12, liked: false },
    { id: "2", title: "Mountain lake", likes: 30, liked: false },
    { id: "3", title: "City lights", likes: 7, liked: false },
    { id: "4", title: "Desert road", likes: 0, liked: false },
    { id: "5", title: "Forest path", likes: 19, liked: false },
    { id: "6", title: "Snowy owl", likes: 41, liked: false },
  ],
}

const Target = Schema.Struct({ id: Schema.String })

type Target = typeof Target.Type

const isLiked = (state: State, id: string): boolean =>
  state.photos.some((photo) => photo.id === id && photo.liked)

export class PhotosStore extends Store.Tag<PhotosStore>()("photos/PhotosStore", {
  state: State,
  initialState,
  actions: {
    liked: Store.action(
      Target,
      (state: State, { id }: Target): State => ({
        photos: state.photos.map((photo) =>
          photo.id === id ? { ...photo, likes: photo.likes + 1, liked: true } : photo,
        ),
      }),
      (state: State, { id }: Target) => (isLiked(state, id) ? "Already liked" : null),
    ),
    likeRolledBack: Store.action(
      Target,
      (state: State, { id }: Target): State => ({
        photos: state.photos.map((photo) =>
          photo.id === id && photo.liked
            ? { ...photo, likes: photo.likes - 1, liked: false }
            : photo,
        ),
      }),
    ),
  },
  selectors: {
    photos: Store.selector(Schema.Array(Photo), (state: State) => state.photos),
    total: Store.selector(Schema.Finite, (state: State) =>
      state.photos.reduce((sum, photo) => sum + photo.likes, 0),
    ),
  },
}) {}

export const sendLike = Store.after(
  PhotosStore.actions.liked,
  Effect.fnUntraced(function* ({ id }: Target, _state: State, send) {
    const server = yield* Server
    const answer = yield* server.like(id)

    if (!answer.ok) yield* send(PhotosStore.actions.likeRolledBack, { id })
  }),
)
