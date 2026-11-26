export const commandNames: ReadonlyArray<string> = [
  "New file",
  "Open settings",
  "Toggle theme",
  "Sign out",
]

export const matchingNames = (filter: string): ReadonlyArray<string> => {
  const text = filter.trim().toLowerCase()
  return commandNames.filter((name) => name.toLowerCase().includes(text))
}

export const firstMatch = (filter: string): string => matchingNames(filter).at(0) ?? ""

export const steppedMatch = (filter: string, active: string, step: number): string => {
  const names = matchingNames(filter)
  const count = names.length
  const index = names.indexOf(active)
  return count === 0 ? "" : (names.at((index + step + count) % count) ?? "")
}
