import { Schema } from "effect"
import {
  For,
  Props,
  Reactive,
  Show,
  UiState,
  compose,
  withHandlers,
  withKey,
  withProps,
  withUiState,
} from "spar"
import { Model } from "./sales.ts"

export const BarChart = compose(
  withProps({ model: Props.Reactive(Model) }),
  withUiState("active", Schema.String, ""),
  withHandlers((props) => ({
    bars: Reactive.map(props.model, (model) => model.bars),
    tip: Reactive.map(props.active, (active) => active !== ""),
    onShow: (name: string) => UiState.set(props.active, name),
    onHide: UiState.set(props.active, ""),
  })),
  withKey("Escape", (props) => UiState.set(props.active, "")),
)((props) => (
  <div class="chart">
    <svg role="group" aria-label="Monthly totals" viewBox="0 0 400 200" class="bars">
      <line x1="20" y1="180" x2="380" y2="180" class="axis" />
      <For each={props.bars} by={(bar) => bar.name}>
        {(bar, name) => (
          <rect
            class="bar"
            role="img"
            tabindex="0"
            aria-label={name}
            x={Reactive.map(bar, (now) => String(now.x))}
            y={Reactive.map(bar, (now) => String(now.y))}
            width={Reactive.map(bar, (now) => String(now.width))}
            height={Reactive.map(bar, (now) => String(now.height))}
            onPointerenter={props.onShow(name)}
            onPointerleave={props.onHide}
            onFocus={props.onShow(name)}
            onBlur={props.onHide}
          />
        )}
      </For>
    </svg>
    <Show when={props.tip}>
      <div role="tooltip" class="tooltip">
        {props.active}
      </div>
    </Show>
  </div>
))

export const LineChart = compose(
  withProps({ model: Props.Reactive(Model) }),
  withHandlers((props) => ({
    lines: Reactive.map(props.model, (model) => model.lines),
    label: Reactive.map(props.model, (model) => model.lineName),
  })),
)((props) => (
  <div class="chart">
    <svg role="img" aria-label={props.label} viewBox="0 0 400 200" class="lines">
      <line x1="20" y1="180" x2="380" y2="180" class="axis" />
      <For each={props.lines} by={(line) => line.key}>
        {(line, key) => (
          <polyline class={`line line-${key}`} points={Reactive.map(line, (now) => now.points)} />
        )}
      </For>
    </svg>
  </div>
))
