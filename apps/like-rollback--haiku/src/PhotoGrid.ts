import { Effect, pipe } from "effect"
import { Reactive, View } from "spar"
import { PhotoCardView } from "./PhotoCardView.tsx"
import { PhotoGridView } from "./PhotoGridView.tsx"
import { PhotosStore } from "./PhotosStore.ts"
import type { Photo } from "./photos.ts"

export const PhotoGrid = View.connect(
  Effect.fnUntraced(function* () {
    const store = yield* PhotosStore

    return {
      total: store.select.total,
      cards: yield* pipe(
        store.select.photos,
        Reactive.mapBy(
          (photo: Photo) => String(photo.id),
          PhotoCardView,
          (photo, id) => ({
            title: Reactive.map(photo, (now) => now.title),
            likes: Reactive.map(photo, (now) => now.likes),
            likesLabel: Reactive.map(photo, (now) => `Likes for ${now.title}`),
            buttonLabel: Reactive.map(photo, (now) => `Like ${now.title}`),
            pressed: Reactive.map(photo, (now) => String(now.liked)),
            liked: Reactive.map(photo, (now) => now.liked),
            onLike: store.commands.liked(Number(id)),
          }),
        ),
      ),
    }
  }),
)(PhotoGridView)
