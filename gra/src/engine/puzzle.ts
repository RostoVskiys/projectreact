import type { Direction, PuzzleSize } from '../types/puzzle'

export type PuzzleTiles = number[]

export interface PuzzleMove {
  tileIndex: number
  blankIndex: number
  direction: Direction
}

export interface SolverResult {
  moves: PuzzleMove[]
  exploredStates: number
}

export class PuzzleEngine {
  readonly size: PuzzleSize
  readonly tileCount: number

  constructor(size: PuzzleSize) {
    this.size = size
    this.tileCount = size * size
  }

  createSolved(): PuzzleTiles {
    return Array.from({ length: this.tileCount }, (_, index) =>
      index === this.tileCount - 1 ? 0 : index + 1,
    )
  }

  isSolved(tiles: PuzzleTiles): boolean {
    return tiles.every((tile, index) =>
      index === this.tileCount - 1 ? tile === 0 : tile === index + 1,
    )
  }

  isSolvable(tiles: PuzzleTiles): boolean {
    if (tiles.length !== this.tileCount) return false

    let inversions = 0
    for (let i = 0; i < tiles.length; i += 1) {
      if (tiles[i] === 0) continue
      for (let j = i + 1; j < tiles.length; j += 1) {
        if (tiles[j] !== 0 && tiles[i] > tiles[j]) inversions += 1
      }
    }

    if (this.size === 3) return inversions % 2 === 0

    const blankRowFromBottom = this.size - Math.floor(tiles.indexOf(0) / this.size)
    if (blankRowFromBottom % 2 === 1) return inversions % 2 === 0
    return inversions % 2 === 1
  }

  getBlankIndex(tiles: PuzzleTiles): number {
    return tiles.indexOf(0)
  }

  getNeighborIndices(tiles: PuzzleTiles): number[] {
    const blank = this.getBlankIndex(tiles)
    if (blank < 0) return []

    const row = Math.floor(blank / this.size)
    const column = blank % this.size
    const neighbors: number[] = []
    if (row > 0) neighbors.push(blank - this.size)
    if (row < this.size - 1) neighbors.push(blank + this.size)
    if (column > 0) neighbors.push(blank - 1)
    if (column < this.size - 1) neighbors.push(blank + 1)
    return neighbors
  }

  canMove(tiles: PuzzleTiles, tileIndex: number): boolean {
    return this.getNeighborIndices(tiles).includes(tileIndex)
  }

  moveTile(tiles: PuzzleTiles, tileIndex: number): PuzzleTiles | null {
    if (!this.canMove(tiles, tileIndex)) return null
    const blankIndex = this.getBlankIndex(tiles)
    const next = [...tiles]
    ;[next[blankIndex], next[tileIndex]] = [next[tileIndex], next[blankIndex]]
    return next
  }

  moveBlank(tiles: PuzzleTiles, direction: Direction): PuzzleTiles | null {
    const blank = this.getBlankIndex(tiles)
    const row = Math.floor(blank / this.size)
    const column = blank % this.size
    let tileIndex = -1

    if (direction === 'up' && row > 0) tileIndex = blank - this.size
    if (direction === 'down' && row < this.size - 1) tileIndex = blank + this.size
    if (direction === 'left' && column > 0) tileIndex = blank - 1
    if (direction === 'right' && column < this.size - 1) tileIndex = blank + 1

    return tileIndex >= 0 ? this.moveTile(tiles, tileIndex) : null
  }

  computerShuffle(moveCount = 100, random: () => number = Math.random): {
    tiles: PuzzleTiles
    moves: number
  } {
    let tiles = this.createSolved()
    let previousBlank = -1

    for (let step = 0; step < moveCount; step += 1) {
      let candidates = this.getNeighborIndices(tiles).filter(
        (index) => index !== previousBlank,
      )
      if (candidates.length === 0) candidates = this.getNeighborIndices(tiles)
      const picked = candidates[Math.floor(random() * candidates.length)]
      const blank = this.getBlankIndex(tiles)
      const moved = this.moveTile(tiles, picked)
      if (!moved) continue
      previousBlank = blank
      tiles = moved
    }

    if (this.isSolved(tiles)) {
      const neighbor = this.getNeighborIndices(tiles)[0]
      const moved = this.moveTile(tiles, neighbor)
      if (moved) tiles = moved
    }

    return { tiles, moves: moveCount }
  }

  private manhattan(tiles: PuzzleTiles): number {
    let distance = 0
    tiles.forEach((tile, index) => {
      if (tile === 0) return
      const target = tile - 1
      const row = Math.floor(index / this.size)
      const column = index % this.size
      const targetRow = Math.floor(target / this.size)
      const targetColumn = target % this.size
      distance += Math.abs(row - targetRow) + Math.abs(column - targetColumn)
    })
    return distance
  }

  solveHint(start: PuzzleTiles): SolverResult | null {
    if (!this.isSolvable(start) || this.isSolved(start)) {
      return this.isSolved(start) ? { moves: [], exploredStates: 0 } : null
    }

    const goalKey = this.createSolved().join(',')
    const queue: Array<{ tiles: PuzzleTiles; moves: PuzzleMove[]; cost: number }> = [
      { tiles: [...start], moves: [], cost: 0 },
    ]
    const bestCost = new Map<string, number>([[start.join(','), 0]])
    let exploredStates = 0

    while (queue.length > 0) {
      queue.sort((a, b) =>
        a.cost + this.manhattan(a.tiles) - (b.cost + this.manhattan(b.tiles)),
      )
      const current = queue.shift()
      if (!current) break
      exploredStates += 1

      const key = current.tiles.join(',')
      if (key === goalKey) return { moves: current.moves, exploredStates }

      const blank = this.getBlankIndex(current.tiles)
      for (const tileIndex of this.getNeighborIndices(current.tiles)) {
        const next = this.moveTile(current.tiles, tileIndex)
        if (!next) continue
        const nextKey = next.join(',')
        const nextCost = current.cost + 1
        if ((bestCost.get(nextKey) ?? Number.POSITIVE_INFINITY) <= nextCost) continue

        bestCost.set(nextKey, nextCost)
        const rowDelta = Math.floor(blank / this.size) - Math.floor(tileIndex / this.size)
        const columnDelta = (blank % this.size) - (tileIndex % this.size)
        const direction: Direction =
          rowDelta < 0 ? 'up' : rowDelta > 0 ? 'down' : columnDelta < 0 ? 'left' : 'right'

        queue.push({
          tiles: next,
          cost: nextCost,
          moves: [...current.moves, { tileIndex, blankIndex: blank, direction }],
        })
      }
    }

    return null
  }
}
