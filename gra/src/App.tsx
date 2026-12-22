import { useEffect, useMemo, useState } from 'react'
import { Board } from './components/Board'
import { ControlStatsBar } from './components/ControlStatsBar'
import { PuzzleEngine } from './engine/puzzle'
import type { Direction, PlayMode, PuzzleSize, PuzzleStats, Theme } from './types/puzzle'
import './App.css'

const THEME_KEY = 'puzzle-theme'

function getInitialTheme(): Theme {
  const saved = window.localStorage.getItem(THEME_KEY)
  return saved === 'light' || saved === 'dark' ? saved : 'dark'
}

export default function App() {
  const [size, setSize] = useState<PuzzleSize>(4)
  const [theme, setTheme] = useState<Theme>(getInitialTheme)
  const [playMode, setPlayMode] = useState<PlayMode>('user')
  const engine = useMemo(() => new PuzzleEngine(size), [size])
  const [tiles, setTiles] = useState(() => engine.createSolved())
  const [elapsedSeconds, setElapsedSeconds] = useState(0)
  const [isRunning, setIsRunning] = useState(false)
  const [shuffleCount, setShuffleCount] = useState(0)
  const [targetMoves, setTargetMoves] = useState(0)
  const [actualMoves, setActualMoves] = useState(0)
  const [hint, setHint] = useState<string>('')

  useEffect(() => {
    document.documentElement.dataset.theme = theme
    window.localStorage.setItem(THEME_KEY, theme)
  }, [theme])

  useEffect(() => {
    if (!isRunning) return
    const timer = window.setInterval(() => {
      setElapsedSeconds((seconds) => seconds + 1)
    }, 1000)
    return () => window.clearInterval(timer)
  }, [isRunning])

  const resetStats = () => {
    setElapsedSeconds(0)
    setIsRunning(false)
    setShuffleCount(0)
    setTargetMoves(0)
    setActualMoves(0)
    setHint('')
  }

  const changeSize = (nextSize: PuzzleSize) => {
    const nextEngine = new PuzzleEngine(nextSize)
    setSize(nextSize)
    setTiles(nextEngine.createSolved())
    resetStats()
  }

  const startComputerShuffle = () => {
    const moveCount = size === 3 ? 40 : 120
    const result = engine.computerShuffle(moveCount)
    setTiles(result.tiles)
    setShuffleCount((count) => count + 1)
    setTargetMoves(result.moves)
    setActualMoves(0)
    setElapsedSeconds(0)
    setIsRunning(true)
    setHint('')
  }

  const startManualShuffle = () => {
    setTiles(engine.createSolved())
    setShuffleCount((count) => count + 1)
    setTargetMoves(0)
    setActualMoves(0)
    setElapsedSeconds(0)
    setIsRunning(true)
    setHint('Режим ручного змішування: натискайте сусідні плитки.')
  }

  const applyMove = (tileIndex: number) => {
    if (engine.isSolved(tiles)) return
    const moved = engine.moveTile(tiles, tileIndex)
    if (!moved) return
    setTiles(moved)
    setActualMoves((moves) => moves + 1)
    setHint('')
  }

  const applyDirection = (direction: Direction) => {
    if (engine.isSolved(tiles)) return
    const moved = engine.moveBlank(tiles, direction)
    if (!moved) return
    setTiles(moved)
    setActualMoves((moves) => moves + 1)
    setHint('')
  }

  useEffect(() => {
    const handleKeyDown = (event: KeyboardEvent) => {
      const directions: Record<string, Direction> = {
        w: 'up',
        arrowup: 'up',
        s: 'down',
        arrowdown: 'down',
        a: 'left',
        arrowleft: 'left',
        d: 'right',
        arrowright: 'right',
      }
      const direction = directions[event.key.toLowerCase()]
      if (direction) {
        event.preventDefault()
        applyDirection(direction)
      }
    }

    window.addEventListener('keydown', handleKeyDown)
    return () => window.removeEventListener('keydown', handleKeyDown)
  })

  const showHint = () => {
    setPlayMode('computer')
    setHint('Шукаю наступний хід A*...')
    window.setTimeout(() => {
      const result = engine.solveHint(tiles)
      if (!result) {
        setHint('Поточний стан не має розв’язку.')
      } else if (result.moves.length === 0) {
        setHint('Головоломка вже розв’язана.')
      } else {
        setHint(
          `Наступний хід: перемістити плитку ${tiles[result.moves[0].tileIndex]} (${result.moves.length} ходів до розв’язку).`,
        )
      }
    }, 0)
  }

  const stats: PuzzleStats = {
    elapsedSeconds,
    shuffleCount,
    targetMoves,
    remainingMoves: Math.max(targetMoves - actualMoves, 0),
    actualMoves,
  }

  return (
    <main className="app-shell">
      <header className="app-header">
        <div>
          <p className="eyebrow">Підсумковий проєкт</p>
          <h1>Головоломка «15»</h1>
        </div>
        <span className="status-pill">{engine.isSolved(tiles) ? 'Розв’язано' : 'У процесі'}</span>
      </header>

      <section className="game-layout">
        <div className="board-column">
          <Board
            tiles={tiles}
            size={size}
            onTileClick={applyMove}
            disabled={false}
          />
          {hint && <p className="hint" role="status">{hint}</p>}
          <p className="keyboard-help">Клавіатура: WASD або стрілки</p>
        </div>

        <ControlStatsBar
          size={size}
          theme={theme}
          playMode={playMode}
          stats={stats}
          isRunning={isRunning}
          onSizeChange={changeSize}
          onThemeChange={setTheme}
          onModeChange={setPlayMode}
          onManualShuffle={startManualShuffle}
          onComputerShuffle={startComputerShuffle}
          onHint={showHint}
          onToggleTimer={() => setIsRunning((running) => !running)}
          onResetTimer={() => setElapsedSeconds(0)}
          onResetStats={resetStats}
        />
      </section>
    </main>
  )
}
