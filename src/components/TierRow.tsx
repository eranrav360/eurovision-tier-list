import { useDroppable } from '@dnd-kit/core'
import { SortableContext, horizontalListSortingStrategy } from '@dnd-kit/sortable'
import type { TierLabel, Song } from '../types'
import SongCard from './SongCard'

const TIER_COLORS: Record<TierLabel, string> = {
  S: '#FF7F7F',
  A: '#FFBF7F',
  B: '#FFDF7F',
  C: '#7FFF7F',
  D: '#7FBFFF',
  F: '#BF7FFF',
}

interface Props {
  tier: TierLabel
  songs: Song[]
  activeId: string | null
}

export default function TierRow({ tier, songs, activeId }: Props) {
  const { setNodeRef, isOver } = useDroppable({ id: `tier-${tier}` })

  return (
    <div className="flex min-h-[108px]" style={{ borderBottom: '1px solid rgba(255,255,255,0.08)' }}>
      {/* Label */}
      <div
        className="flex items-center justify-center font-bold text-2xl flex-shrink-0"
        style={{ width: 80, background: TIER_COLORS[tier], color: '#0a0e2e' }}
      >
        {tier}
      </div>

      {/* Drop zone */}
      <div
        ref={setNodeRef}
        className="flex flex-wrap gap-2 p-2 flex-1 transition-colors"
        style={{ background: isOver ? 'rgba(255,255,255,0.06)' : 'rgba(255,255,255,0.02)', minHeight: 108 }}
      >
        <SortableContext items={songs.map(s => s.id)} strategy={horizontalListSortingStrategy}>
          {songs.map(song => (
            <SongCard key={song.id} song={song} isDragging={song.id === activeId} />
          ))}
        </SortableContext>
      </div>
    </div>
  )
}
