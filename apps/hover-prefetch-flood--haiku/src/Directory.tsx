import { Effect } from "effect"
import { For, Reactive, View, compose, withHandlers, withStore } from "spar"
import { DirectoryStore } from "./DirectoryStore.ts"
import { PersonCard } from "./PersonCard.tsx"
import { nameOf } from "./people.ts"

const allIds: number[] = Array.from({ length: 200 }, (_, index) => index + 1)

const withCard = (props: { readonly open: Reactive.Reactive<number> }) =>
  Effect.map(View.child(PersonCard, { open: props.open }), (card) => ({ card }))

export const Directory = compose(
  withStore(DirectoryStore, (store) => ({
    calls: store.select.calls,
    open: store.select.open,
    pointerEntered: (id: number) => store.commands.pointerEntered(id),
    pointerLeft: (id: number) => store.commands.pointerLeft(id),
    focused: (id: number) => store.commands.focused(id),
    blurred: (id: number) => store.commands.blurred(id),
  })),
  withHandlers((props) => ({
    ids: Reactive.map(props.open, () => allIds),
  })),
  withCard,
)((props) => (
  <div class="directory">
    <section>
      <h1>People</h1>
      <p>
        Server calls <output role="status" aria-label="Server calls">{props.calls}</output>
      </p>
      <ul aria-label="People">
        <For each={props.ids} by={(id) => String(id)}>
          {(_id, key) => (
            <li>
              <button
                type="button"
                onPointerenter={props.pointerEntered(Number(key))}
                onPointerleave={props.pointerLeft(Number(key))}
                onFocus={props.focused(Number(key))}
                onBlur={props.blurred(Number(key))}
              >
                {nameOf(Number(key))}
              </button>
            </li>
          )}
        </For>
      </ul>
    </section>
    <aside>{props.card}</aside>
  </div>
))
