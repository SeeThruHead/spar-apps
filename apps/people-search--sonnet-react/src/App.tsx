import { useState } from 'react'
import { QueryClient, QueryClientProvider, useQuery } from '@tanstack/react-query'
import { search } from './server/directory'
import './styles.css'

const client = new QueryClient()

const People = () => {
  const [text, setText] = useState('')
  const query = useQuery({
    queryKey: ['search', text],
    queryFn: () => search(text),
    enabled: text !== '',
  })

  const results = text !== '' && query.data ? query.data : []
  let status: string
  if (text === '') status = 'Type to search'
  else if (query.data) status = `${query.data.length} found for "${text}"`
  else status = 'Searching'

  return (
    <main>
      <h1>People</h1>
      <input
        type="search"
        role="searchbox"
        aria-label="Search people"
        value={text}
        onChange={(e) => setText(e.target.value)}
      />
      <div role="status" aria-label="Search state">
        {status}
      </div>
      <ul aria-label="Results">
        {results.map((name) => (
          <li key={name}>{name}</li>
        ))}
      </ul>
    </main>
  )
}

export const App = () => (
  <QueryClientProvider client={client}>
    <People />
  </QueryClientProvider>
)
