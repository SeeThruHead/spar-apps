import { Effect, pipe } from "effect"
import { Reactive, View } from "spar"
import { emptySwitches } from "./domain.ts"
import { NotificationsFormView, NotificationsPageView } from "./NotificationsView.tsx"
import { NotificationsQuery } from "./queries.ts"
import { SettingsStore } from "./SettingsStore.ts"

const NotificationsForm = View.connect(
  Effect.fnUntraced(function* () {
    const store = yield* SettingsStore
    const notifications = yield* NotificationsQuery.ask()
    const loaded = yield* notifications.value.get

    yield* store.commands.notificationsOpened(loaded ?? emptySwitches)

    return {
      comments: store.select.comments,
      mentions: store.select.mentions,
      weekly: store.select.weekly,
      news: store.select.news,
      saving: store.select.notificationsSaving,
      status: store.select.notificationsStatus,
      onComments: store.commands.switchToggled("comments"),
      onMentions: store.commands.switchToggled("mentions"),
      onWeekly: store.commands.switchToggled("weekly"),
      onNews: store.commands.switchToggled("news"),
      onSubmit: store.commands.notificationsSubmitted(),
    }
  }),
)(NotificationsFormView)

export const NotificationsPage = View.connect(
  Effect.fnUntraced(function* () {
    const store = yield* SettingsStore
    const notifications = yield* NotificationsQuery.ask()

    yield* store.commands.pageOpened("notifications")

    return {
      form: yield* pipe(
        Reactive.map(notifications.value, (value) => value !== null),
        Reactive.when(NotificationsForm, {}),
      ),
    }
  }),
)(NotificationsPageView)
