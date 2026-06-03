import { useState } from 'react'
import FilterScreen from './components/FilterScreen'
import TierListScreen from './components/TierListScreen'
import type { Filter } from './types'

export default function App() {
  const [filter, setFilter] = useState<Filter | null>(null)

  return filter
    ? <TierListScreen filter={filter} onBack={() => setFilter(null)} />
    : <FilterScreen onStart={setFilter} />
}
