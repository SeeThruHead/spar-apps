import "./styles.css"
import { Stopwatch } from "./Stopwatch.ts"
import { StopwatchStore } from "./StopwatchStore.ts"

export const Root = Stopwatch

export const layer = StopwatchStore.layer()
