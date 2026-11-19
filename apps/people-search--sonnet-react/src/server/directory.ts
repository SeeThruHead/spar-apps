const PEOPLE = [
  'Ada Lovelace',
  'Adam Smith',
  'Adele Goldberg',
  'Alan Turing',
  'Alan Kay',
  'Barbara Liskov',
  'Grace Hopper',
  'Margaret Hamilton',
]

export const search = (text: string): Promise<string[]> => {
  const delay = text.length === 1 ? 900 : text.length === 2 ? 500 : 100
  const needle = text.toLowerCase()
  return new Promise((resolve) => {
    setTimeout(() => resolve(PEOPLE.filter((p) => p.toLowerCase().includes(needle))), delay)
  })
}
