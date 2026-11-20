import { Effect, Schema } from "effect"
import { Props, Reactive, View } from "spar"
import { Photo, PhotosStore } from "./PhotosStore.ts"
import { PhotoView } from "./PhotoView.tsx"

export const PhotoRow = View.taking(
  { photo: Props.Reactive(Photo), id: Schema.String },
  Effect.fnUntraced(function* ({ photo, id }) {
    const store = yield* PhotosStore

    return {
      title: Reactive.map(photo, (now) => now.title),
      imageName: Reactive.map(photo, (now) => now.title),
      likesName: Reactive.map(photo, (now) => `Likes for ${now.title}`),
      buttonName: Reactive.map(photo, (now) => `Like ${now.title}`),
      likes: Reactive.map(photo, (now) => now.likes),
      pressed: Reactive.map(photo, (now) => (now.liked ? "true" : "false")),
      disabled: Reactive.map(photo, (now) => now.liked),
      onLike: store.commands.liked({ id }),
    }
  }),
)(PhotoView)
