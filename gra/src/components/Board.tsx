import type { CSSProperties, KeyboardEvent } from 'react'
import type { PuzzleSize } from '../types/puzzle'

interface BoardProps {
  tiles: number[]
  size: PuzzleSize
  onTileClick: (index: number) => void
  disabled?: boolean
}

export function Board({ tiles, size, onTileClick, disabled = false }: BoardProps) {
  const handleKeyDown = (event: KeyboardEvent<HTMLButtonElement>, index: number) => {
    if (event.key === 'Enter' || event.key === ' ') {
      event.preventDefault()
      onTileClick(index)
    }
  }

  return (
    <div
      className="board"
      style={{ '--grid-size': size } as CSSProperties}
      role="grid"
      aria-label={`${size} by ${size} puzzle board`}
    >
      {tiles.map((tile, index) => {
        const row = Math.floor(index / size)
        const column = index % size
        if (tile === 0) {
          return (
            <div
              className="tile tile-empty"
              key="empty"
              style={{ '--row': row, '--column': column } as CSSProperties}
              role="gridcell"
              aria-label="Empty space"
            />
          )
        }

        return (
          <button
            type="button"
            className="tile"
            key={tile}
            style={{ '--row': row, '--column': column } as CSSProperties}
            onClick={() => onTileClick(index)}
            onKeyDown={(event) => handleKeyDown(event, index)}
            disabled={disabled}
            role="gridcell"
            aria-label={`Tile ${tile}`}
          >
            {tile}
          </button>
        )
      })}
    </div>
  )
}
