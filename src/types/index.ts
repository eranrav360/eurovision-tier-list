export type TierLabel = 'S' | 'A' | 'B' | 'C' | 'D' | 'F'

export interface Song {
  id: string
  year: string
  title: string
  artist: string
  country: string
  filename: string
  relativePath: string
}

export type FilterMode = 'year' | 'country' | 'random'

export interface Filter {
  mode: FilterMode
  value: string | number
}

export interface SavedSession {
  version: 1
  filter: Filter
  tiers: Record<string, TierLabel | 'pool'>
}
