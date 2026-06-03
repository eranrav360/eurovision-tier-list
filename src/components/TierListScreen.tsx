import { useState, useEffect, useRef, useCallback } from 'react'
import {
  DndContext,
  DragOverlay,
  closestCenter,
  KeyboardSensor,
  PointerSensor,
  useSensor,
  useSensors,
  type DragEndEvent,
  type DragStartEvent,
} from '@dnd-kit/core'
import { SortableContext, horizontalListSortingStrategy } from '@dnd-kit/sortable'
import { useDroppable } from '@dnd-kit/core'
import html2canvas from 'html2canvas'
import type { Filter, Song, TierLabel } from '../types'
import { loadSession, saveSession, clearSession, filtersMatch } from '../utils/storage'
import TierRow from './TierRow'
import SongCard from './SongCard'

const TIERS: TierLabel[] = ['S', 'A', 'B', 'C', 'D', 'F']

interface Props {
  filter: Filter
  onBack: () => void
}

function PoolDropZone({ songs, activeId }: { songs: Song[]; activeId: string | null }) {
  const { setNodeRef, isOver } = useDroppable({ id: 'pool' })
  return (
    <div
      ref={setNodeRef}
      className="flex gap-2 p-2 overflow-x-auto flex-nowrap h-full"
      style={{ background: isOver ? 'rgba(255,255,255,0.06)' : 'transparent', minHeight: 108 }}
    >
      <SortableContext items={songs.map(s => s.id)} strategy={horizontalListSortingStrategy}>
        {songs.map(song => (
          <SongCard key={song.id} song={song} isDragging={song.id === activeId} />
        ))}
      </SortableContext>
    </div>
  )
}

export default function TierListScreen({ filter, onBack }: Props) {
  const [songs, setSongs] = useState<Song[]>([])
  const [tiers, setTiers] = useState<Record<string, TierLabel | 'pool'>>({})
  const [activeId, setActiveId] = useState<string | null>(null)
  const [toast, setToast] = useState(false)
  const tierRowsRef = useRef<HTMLDivElement>(null)

  const sensors = useSensors(
    useSensor(PointerSensor, { activationConstraint: { distance: 5 } }),
    useSensor(KeyboardSensor),
  )

  useEffect(() => {
    const url = filter.mode === 'random'
      ? `/api/songs?random=${filter.value}`
      : filter.mode === 'year'
      ? `/api/songs?year=${filter.value}`
      : `/api/songs?country=${encodeURIComponent(String(filter.value))}`

    fetch(url)
      .then(r => r.json())
      .then((data: Song[]) => {
        setSongs(data)
        const initial: Record<string, TierLabel | 'pool'> = {}
        data.forEach(s => { initial[s.id] = 'pool' })

        const saved = loadSession()
        if (saved && filtersMatch(saved.filter, filter)) {
          const restored: Record<string, TierLabel | 'pool'> = { ...initial }
          data.forEach(s => {
            if (saved.tiers[s.id]) restored[s.id] = saved.tiers[s.id]
          })
          setTiers(restored)
          setToast(true)
          setTimeout(() => setToast(false), 3000)
        } else {
          setTiers(initial)
        }
      })
  }, [filter])

  const songsInTier = useCallback((tier: TierLabel | 'pool') =>
    songs.filter(s => tiers[s.id] === tier), [songs, tiers])

  const activeSong = songs.find(s => s.id === activeId) ?? null

  function handleDragStart({ active }: DragStartEvent) {
    setActiveId(String(active.id))
  }

  function handleDragEnd({ active, over }: DragEndEvent) {
    setActiveId(null)
    if (!over) return

    const overId = String(over.id)
    const activeCardId = String(active.id)

    // Determine destination tier/pool
    let dest: TierLabel | 'pool'
    if (overId === 'pool') {
      dest = 'pool'
    } else if (overId.startsWith('tier-')) {
      dest = overId.replace('tier-', '') as TierLabel
    } else {
      // Dropped onto another card — find which zone that card is in
      const targetSong = songs.find(s => s.id === overId)
      if (!targetSong) return
      dest = tiers[targetSong.id] as TierLabel | 'pool'
    }

    setTiers(prev => {
      const next = { ...prev, [activeCardId]: dest }
      saveSession(filter, next)
      return next
    })
  }

  function handleReset() {
    if (!window.confirm('Reset all rankings? This cannot be undone.')) return
    const reset: Record<string, TierLabel | 'pool'> = {}
    songs.forEach(s => { reset[s.id] = 'pool' })
    setTiers(reset)
    clearSession()
  }

  function handleBack() {
    const anyRanked = Object.values(tiers).some(t => t !== 'pool')
    if (anyRanked && !window.confirm('Go back? Your rankings are saved locally.')) return
    onBack()
  }

  async function handleSnapshot() {
    if (!tierRowsRef.current) return
    const canvas = await html2canvas(tierRowsRef.current, { backgroundColor: '#0a0e2e', useCORS: true })
    const a = document.createElement('a')
    a.href = canvas.toDataURL('image/png')
    a.download = 'eurovision-tierlist.png'
    a.click()
  }

  return (
    <div className="flex flex-col" style={{ height: '100vh', background: '#0a0e2e' }}>
      {/* Toast */}
      {toast && (
        <div className="fixed top-4 left-1/2 -translate-x-1/2 z-50 px-6 py-3 rounded-full text-sm font-medium"
          style={{ background: '#f5c518', color: '#0a0e2e' }}>
          ↩ Previous session restored
        </div>
      )}

      {/* Toolbar */}
      <div className="flex items-center gap-3 px-4 py-3 flex-shrink-0"
        style={{ background: 'rgba(255,255,255,0.05)', borderBottom: '1px solid rgba(255,255,255,0.1)' }}>
        <button onClick={handleBack}
          className="px-4 py-2 rounded-lg text-sm font-medium hover:bg-white/10 transition-colors text-white">
          ← Back
        </button>
        <div className="flex-1 text-center font-bold text-yellow-400 text-lg">
          ⭐ Eurovision Tier List
        </div>
        <button onClick={handleReset}
          className="px-4 py-2 rounded-lg text-sm font-medium hover:bg-white/10 transition-colors text-white">
          Reset
        </button>
        <button onClick={handleSnapshot}
          className="px-4 py-2 rounded-lg text-sm font-medium text-black"
          style={{ background: '#f5c518' }}>
          📸 Save snapshot
        </button>
      </div>

      {/* Tier rows */}
      <div ref={tierRowsRef} className="flex-1 overflow-y-auto">
        <DndContext
          sensors={sensors}
          collisionDetection={closestCenter}
          onDragStart={handleDragStart}
          onDragEnd={handleDragEnd}
        >
          {TIERS.map(tier => (
            <TierRow key={tier} tier={tier} songs={songsInTier(tier)} activeId={activeId} />
          ))}

          {/* Pool */}
          <div className="flex-shrink-0" style={{ height: 130, borderTop: '2px solid rgba(255,255,255,0.15)', background: 'rgba(0,0,0,0.3)' }}>
            <div className="text-xs text-blue-400 px-3 pt-2 font-medium">UNRANKED</div>
            <PoolDropZone songs={songsInTier('pool')} activeId={activeId} />
          </div>

          <DragOverlay>
            {activeSong && (
              <div style={{ transform: 'scale(1.05)', opacity: 0.95 }}>
                <SongCard song={activeSong} />
              </div>
            )}
          </DragOverlay>
        </DndContext>
      </div>
    </div>
  )
}
