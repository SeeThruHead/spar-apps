import { DateTime, Schema } from "effect"

export const text = Schema.encodeSync(Schema.fromJsonString(Schema.Unknown))

export const isoOf = (millis: number): string => DateTime.formatIso(DateTime.makeUnsafe(millis))
