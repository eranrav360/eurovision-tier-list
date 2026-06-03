import { useSortable } from '@dnd-kit/sortable'
import { CSS } from '@dnd-kit/utilities'
import type { Song } from '../types'
import { getFlag } from '../utils/countryFlag'

interface Props {
  song: Song
  isDragging?: boolean
}

function isImage(filename: string) {
  return /\.(jpg|jpeg|png|webp)$/i.test(filename)
}

export default function SongCard({ song, isDragging = false }: Props) {
  const { attributes, listeners, setNodeRef, transform, transition } = useSortable({ id: song.id })

  const cardStyle: React.CSSProperties = {
    transform: CSS.Transform.toString(transform),
    transition,
    opacity: isDragging ? 0.4 : 1,
    width: 80,
    height: 100,
    background: '#1e2248',
    border: '1px solid rgba(255,255,255,0.15)',
    position: 'relative',
    flexShrink: 0,
    borderRadius: 8,
    overflow: 'hidden',
    cursor: 'grab',
    userSelect: 'none',
  }

  const imgUrl = `/media/${song.relativePath.replace(/\\/g, '/')}`

  return (
    <div
      ref={setNodeRef}
      style={cardStyle}
      {...attributes}
      {...listeners}
      title={`${song.title} — ${song.artist}`}
    >
      {isImage(song.filename) ? (
        <img
          src={imgUrl}
          alt={song.title}
          style={{ position: 'absolute', inset: 0, width: '100%', height: '100%', objectFit: 'cover' }}
          draggable={false}
        />
      ) : (
        <div style={{ position: 'absolute', inset: 0, display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 36 }}>
          🎵
        </div>
      )}

      <div style={{ position: 'absolute', inset: 0, background: 'linear-gradient(to top, rgba(0,0,0,0.85) 40%, rgba(0,0,0,0.2) 100%)' }} />

      <div style={{ position: 'absolute', top: 3, right: 3, fontSize: 9, fontWeight: 700, padding: '1px 3px', borderRadius: 3, background: 'rgba(0,0,0,0.7)', color: '#f5c518' }}>
        {song.year}
      </div>

      <div style={{ position: 'absolute', top: 3, left: 3, fontSize: 13, lineHeight: 1 }}>
        {getFlag(song.country)}
      </div>

      <div style={{ position: 'absolute', bottom: 0, left: 0, right: 0, padding: '0 4px 4px' }}>
        <div style={{ fontSize: 9, fontWeight: 600, color: 'white', whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis' }}>
          {song.title}
        </div>
        <div style={{ fontSize: 8, color: 'rgba(255,255,255,0.6)', whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis' }}>
          {song.artist}
        </div>
      </div>
    </div>
  )
}
