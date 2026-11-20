import { Effect, pipe } from "effect"
import { Reactive, View } from "spar"
import { Card } from "./Card.ts"
import { fullName, ids } from "./People.ts"
import { DirectoryView, PersonRowView } from "./DirectoryView.tsx"
import { HoverStore } from "./HoverStore.ts"
import { Server } from "./server/Server.ts"

export const Directory = View.connect(
  Effect.fnUntraced(function* () {
    const hover = yield* HoverStore
    const server = yield* Server

    return {
      calls: Reactive.fromSubscriptionRef(server.calls),
      rows: yield* pipe(
        Reactive.succeed(ids),
        Reactive.mapBy(
          (id: number) => String(id),
          PersonRowView,
          (_item, key) => ({
            name: fullName(Number(key)),
            onEnter: hover.commands.pointerEntered(Number(key)),
            onLeave: hover.commands.pointerLeft(Number(key)),
            onFocus: hover.commands.focusGained(Number(key)),
            onBlur: hover.commands.focusLost(Number(key)),
          }),
        ),
      ),
      card: yield* pipe(
        hover.select.isOpen,
        Reactive.when(Card, { id: hover.select.openId }),
      ),
    }
  }),
)(DirectoryView)
