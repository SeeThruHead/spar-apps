import { Effect, pipe } from "effect"
import { Reactive, View } from "spar"
import { PhotoRow } from "./PhotoRow.ts"
import { PhotosStore } from "./PhotosStore.ts"
import type { Photo } from "./PhotosStore.ts"
import { PhotosView } from "./PhotosView.tsx"

export const Photos = View.connect(
  Effect.fnUntraced(function* () {
    const store = yield* PhotosStore

    const rows =
      yield *
      pipe(
        store.select.photos,
        Reactive.mapBy(
          (photo: Photo) => photo.id,
          PhotoRow,
          (photo, id) => ({ photo, id }),
        ),
      )

    return { total: store.select.total, rows }
  }),
)(PhotosView)
