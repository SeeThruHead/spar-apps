import { Effect, Schema } from "effect"
import { Store } from "spar"
import { catalog, Photo } from "./photos.ts"
import { LikeServer } from "./server/LikeServer.ts"

const State = Schema.Struct({ photos: Schema.Array(Photo) })

type State = typeof State.Type

const initialState: State = { photos: catalog }

const alreadyLiked = (state: State, photoId: number): string | null =>
  state.photos.some((photo) => photo.id === photoId && photo.liked)
    ? "This photo is already liked"
    : null

export class PhotosStore extends Store.Tag<PhotosStore>()("photo-grid/Photos", {
  state: State,
  initialState,
  actions: {
    liked: Store.action(
      Schema.Finite,
      (state: State, photoId: number): State => ({
        photos: state.photos.map((photo) =>
          photo.id === photoId ? { ...photo, likes: photo.likes + 1, liked: true } : photo,
        ),
      }),
      alreadyLiked,
    ),
    likeRolledBack: Store.action(
      Schema.Finite,
      (state: State, photoId: number): State => ({
        photos: state.photos.map((photo) =>
          photo.id === photoId ? { ...photo, likes: photo.likes - 1, liked: false } : photo,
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

export const likeOnServer = Store.after(
  PhotosStore.actions.liked,
  Effect.fnUntraced(function* (photoId, _state: State, send) {
    const server = yield* LikeServer
    const answer = yield* server.like(photoId)

    if (!answer.ok) {
      yield* send(PhotosStore.actions.likeRolledBack, photoId)
    }
  }),
)
