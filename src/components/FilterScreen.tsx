import { useState, useEffect } from 'react'
import type { Filter, FilterMode } from '../types'
import { getFlag } from '../utils/countryFlag'

interface Props {
  onStart: (filter: Filter) => void
}

export default function FilterScreen({ onStart }: Props) {
  const [mode, setMode] = useState<FilterMode | null>(null)
  const [years, setYears] = useState<string[]>([])
  const [countries, setCountries] = useState<string[]>([])
  const [selectedYear, setSelectedYear] = useState<string>('')
  const [countrySearch, setCountrySearch] = useState('')
  const [selectedCountry, setSelectedCountry] = useState('')
  const [randomN, setRandomN] = useState(20)

  useEffect(() => {
    fetch('/api/years').then(r => r.json()).then(setYears)
    fetch('/api/countries').then(r => r.json()).then(setCountries)
  }, [])

  const filteredCountries = countries.filter(c =>
    c.toLowerCase().includes(countrySearch.toLowerCase())
  )

  const isReady =
    (mode === 'year' && selectedYear) ||
    (mode === 'country' && selectedCountry) ||
    mode === 'random'

  function handleStart() {
    if (!mode) return
    const value = mode === 'year' ? selectedYear : mode === 'country' ? selectedCountry : randomN
    onStart({ mode, value })
  }

  return (
    <div className="min-h-screen flex flex-col items-center px-4 py-10"
      style={{ background: 'linear-gradient(135deg, #0a0e2e 0%, #1a1060 50%, #0a0e2e 100%)' }}>

      {/* Header */}
      <div className="text-center mb-12">
        <div className="text-5xl mb-3">⭐🎵⭐</div>
        <h1 className="text-5xl font-bold text-white tracking-tight">
          Eurovision <span style={{ color: '#f5c518' }}>Tier List</span>
        </h1>
        <p className="text-blue-300 mt-2 text-lg">Rank your favourite songs</p>
      </div>

      {/* Mode cards */}
      <div className="w-full max-w-3xl flex flex-col gap-4 mb-8">
        {(['year', 'country', 'random'] as FilterMode[]).map(m => (
          <div
            key={m}
            onClick={() => setMode(mode === m ? null : m)}
            className="rounded-2xl cursor-pointer border transition-all duration-200"
            style={{
              background: mode === m ? 'rgba(245,197,24,0.12)' : 'rgba(255,255,255,0.05)',
              borderColor: mode === m ? '#f5c518' : 'rgba(255,255,255,0.1)',
            }}
          >
            {/* Card header */}
            <div className="flex items-center gap-4 p-5">
              <span className="text-3xl">
                {m === 'year' ? '📅' : m === 'country' ? '🌍' : '🎲'}
              </span>
              <div>
                <div className="text-white font-semibold text-xl">
                  {m === 'year' ? 'By Year' : m === 'country' ? 'By Country' : 'Random'}
                </div>
                <div className="text-blue-300 text-sm">
                  {m === 'year' ? 'Pick songs from a single year'
                    : m === 'country' ? 'Pick songs from one country'
                    : 'Get a random selection to rank'}
                </div>
              </div>
              <div className="ml-auto text-yellow-400 text-xl">
                {mode === m ? '▲' : '▼'}
              </div>
            </div>

            {/* Expanded content */}
            {mode === m && (
              <div className="px-5 pb-5">
                {m === 'year' && (
                  <div className="flex flex-wrap gap-2 max-h-48 overflow-y-auto pr-1">
                    {years.map(y => (
                      <button
                        key={y}
                        onClick={e => { e.stopPropagation(); setSelectedYear(y) }}
                        className="px-3 py-1 rounded-full text-sm font-medium transition-all"
                        style={{
                          background: selectedYear === y ? '#f5c518' : 'rgba(255,255,255,0.1)',
                          color: selectedYear === y ? '#0a0e2e' : 'white',
                        }}
                      >
                        {y}
                      </button>
                    ))}
                  </div>
                )}

                {m === 'country' && (
                  <div onClick={e => e.stopPropagation()}>
                    <input
                      type="text"
                      placeholder="Search countries…"
                      value={countrySearch}
                      onChange={e => setCountrySearch(e.target.value)}
                      className="w-full mb-3 px-4 py-2 rounded-lg bg-white/10 text-white placeholder-blue-300 outline-none border border-white/20 focus:border-yellow-400"
                    />
                    <div className="max-h-48 overflow-y-auto flex flex-col gap-1">
                      {filteredCountries.map(c => (
                        <div
                          key={c}
                          onClick={() => setSelectedCountry(c)}
                          className="flex items-center gap-3 px-4 py-2 rounded-lg cursor-pointer transition-all"
                          style={{
                            background: selectedCountry === c ? 'rgba(245,197,24,0.2)' : 'rgba(255,255,255,0.05)',
                            borderLeft: selectedCountry === c ? '3px solid #f5c518' : '3px solid transparent',
                          }}
                        >
                          <span className="text-2xl">{getFlag(c)}</span>
                          <span className="text-white">{c}</span>
                        </div>
                      ))}
                    </div>
                  </div>
                )}

                {m === 'random' && (
                  <div onClick={e => e.stopPropagation()} className="flex flex-col gap-3">
                    <div className="text-white text-center text-lg font-semibold">
                      Pick <span style={{ color: '#f5c518' }}>{randomN}</span> random songs
                    </div>
                    <input
                      type="range"
                      min={10} max={60} step={5}
                      value={randomN}
                      onChange={e => setRandomN(Number(e.target.value))}
                      className="w-full accent-yellow-400"
                    />
                    <div className="flex justify-between text-blue-300 text-sm">
                      <span>10</span><span>60</span>
                    </div>
                  </div>
                )}
              </div>
            )}
          </div>
        ))}
      </div>

      <button
        onClick={handleStart}
        disabled={!isReady}
        className="px-10 py-4 rounded-full text-xl font-bold transition-all duration-200"
        style={{
          background: isReady ? '#f5c518' : 'rgba(255,255,255,0.1)',
          color: isReady ? '#0a0e2e' : 'rgba(255,255,255,0.3)',
          cursor: isReady ? 'pointer' : 'not-allowed',
          transform: isReady ? 'scale(1)' : 'scale(0.98)',
        }}
      >
        Start Ranking →
      </button>
    </div>
  )
}
