import { filterOf } from "./domain.ts"
import type { Filter } from "./domain.ts"

const textOf = (data: FormData, name: string): string | undefined => {
  const value = data.get(name)

  return typeof value === "string" ? value : undefined
}

export const filterOfSelect = (select: HTMLSelectElement): Filter => {
  const data = new FormData(select.form ?? undefined)

  return filterOf({
    region: textOf(data, "region"),
    from: textOf(data, "from"),
    to: textOf(data, "to"),
  })
}
