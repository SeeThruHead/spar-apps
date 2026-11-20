import { For, Show, compose, withStore } from "spar"
import { DirectoryStore } from "./DirectoryStore.ts"
import { fullName, ids } from "./people.ts"

export const Directory = compose(
  withStore(DirectoryStore, (store) => ({
    calls: store.select.calls,
    isOpen: store.select.isOpen,
    loading: store.select.loading,
    loaded: store.select.loaded,
    name: store.select.name,
    dialogName: store.select.dialogName,
    email: store.select.email,
    team: store.select.team,
    office: store.select.office,
    onEnter: (id: number) => store.commands.pointerEntered(id),
    onLeave: (id: number) => store.commands.pointerLeft(id),
    onFocus: (id: number) => store.commands.focused(id),
    onBlur: (id: number) => store.commands.blurred(id),
  })),
)((props) => (
  <main class="directory">
    <h1>People</h1>
    <p role="status" aria-label="Server calls">
      {props.calls}
    </p>
    <div class="layout">
      <ul aria-label="People" class="names">
        <For each={ids} by={(id) => String(id)}>
          {(_id, key) => (
            <li>
              <button
                type="button"
                onPointerenter={props.onEnter(Number(key))}
                onPointerleave={props.onLeave(Number(key))}
                onFocus={props.onFocus(Number(key))}
                onBlur={props.onBlur(Number(key))}
              >
                {fullName(Number(key))}
              </button>
            </li>
          )}
        </For>
      </ul>
      <Show when={props.isOpen}>
        <div role="dialog" aria-label={props.dialogName} class="card">
          <Show when={props.loading}>
            <p>Loading…</p>
          </Show>
          <Show when={props.loaded}>
            <div class="details">
              <h2>{props.name}</h2>
              <p>{props.email}</p>
              <p>{props.team}</p>
              <p>{props.office}</p>
            </div>
          </Show>
        </div>
      </Show>
    </div>
  </main>
))
