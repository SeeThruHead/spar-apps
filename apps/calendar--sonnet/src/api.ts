import { Schema } from "effect"

export const CalEvent = Schema.Struct({
  id: Schema.Int,
  date: Schema.String,
  time: Schema.String,
  title: Schema.String,
})

export type CalEvent = typeof CalEvent.Type
