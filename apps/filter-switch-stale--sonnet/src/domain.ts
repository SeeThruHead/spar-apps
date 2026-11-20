import { Schema } from "effect"

export const Category = Schema.Literals(["bags", "hats", "shoes"])

export type Category = typeof Category.Type

export const categoryOf = (value: string | undefined): Category =>
  value === "hats" || value === "shoes" ? value : "bags"
