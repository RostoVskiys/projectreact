export type PuzzleSize = 3 | 4
export type Theme = 'light' | 'dark'
export type PlayMode = 'user' | 'computer'
export type ShuffleMode = 'manual' | 'computer'
export type Direction = 'up' | 'down' | 'left' | 'right'

export interface PuzzleStats {
  elapsedSeconds: number
  shuffleCount: number
  targetMoves: number
  remainingMoves: number
  actualMoves: number
}
