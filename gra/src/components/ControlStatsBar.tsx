import type { PlayMode, PuzzleSize, PuzzleStats, Theme } from '../types/puzzle'

interface ControlStatsBarProps {
  size: PuzzleSize
  theme: Theme
  playMode: PlayMode
  stats: PuzzleStats
  isRunning: boolean
  onSizeChange: (size: PuzzleSize) => void
  onThemeChange: (theme: Theme) => void
  onModeChange: (mode: PlayMode) => void
  onManualShuffle: () => void
  onComputerShuffle: () => void
  onHint: () => void
  onToggleTimer: () => void
  onResetTimer: () => void
  onResetStats: () => void
}

function formatTime(totalSeconds: number): string {
  const minutes = Math.floor(totalSeconds / 60)
  const seconds = totalSeconds % 60
  return `${String(minutes).padStart(2, '0')}:${String(seconds).padStart(2, '0')}`
}

export function ControlStatsBar({
  size,
  theme,
  playMode,
  stats,
  isRunning,
  onSizeChange,
  onThemeChange,
  onModeChange,
  onManualShuffle,
  onComputerShuffle,
  onHint,
  onToggleTimer,
  onResetTimer,
  onResetStats,
}: ControlStatsBarProps) {
  return (
    <aside className="controls" aria-label="Puzzle controls and statistics">
      <div className="control-section">
        <span className="control-label">Сітка</span>
        <div className="segmented" aria-label="Grid size">
          <button
            type="button"
            className={size === 3 ? 'active' : ''}
            onClick={() => onSizeChange(3)}
            aria-pressed={size === 3}
          >
            3 × 3
          </button>
          <button
            type="button"
            className={size === 4 ? 'active' : ''}
            onClick={() => onSizeChange(4)}
            aria-pressed={size === 4}
          >
            4 × 4
          </button>
        </div>
      </div>

      <div className="control-section">
        <span className="control-label">Тема</span>
        <div className="segmented" aria-label="Theme">
          <button
            type="button"
            className={theme === 'light' ? 'active' : ''}
            onClick={() => onThemeChange('light')}
            aria-pressed={theme === 'light'}
          >
            Світла
          </button>
          <button
            type="button"
            className={theme === 'dark' ? 'active' : ''}
            onClick={() => onThemeChange('dark')}
            aria-pressed={theme === 'dark'}
          >
            Темна
          </button>
        </div>
      </div>

      <div className="control-section">
        <span className="control-label">Режим</span>
        <div className="segmented" aria-label="Play mode">
          <button
            type="button"
            className={playMode === 'user' ? 'active' : ''}
            onClick={() => onModeChange('user')}
            aria-pressed={playMode === 'user'}
          >
            Користувач
          </button>
          <button
            type="button"
            className={playMode === 'computer' ? 'active' : ''}
            onClick={() => onModeChange('computer')}
            aria-pressed={playMode === 'computer'}
          >
            Комп'ютер
          </button>
        </div>
      </div>

      <div className="control-section button-grid">
        <button type="button" className="primary" onClick={onManualShuffle}>
          Ручне змішування
        </button>
        <button type="button" onClick={onComputerShuffle}>
          Комп'ютерне змішування
        </button>
        {playMode === 'computer' && (
          <button type="button" onClick={onHint}>
            Підказка / наступний хід
          </button>
        )}
      </div>

      <div className="stats" aria-label="Statistics">
        <div className="stat-row stat-time">
          <span>Час</span>
          <strong>{formatTime(stats.elapsedSeconds)}</strong>
        </div>
        <div className="stat-grid">
          <div>
            <span>Змішувань</span>
            <strong>{stats.shuffleCount}</strong>
          </div>
          <div>
            <span>Потрібно ходів</span>
            <strong>{stats.targetMoves}</strong>
 </div>
          <div>
            <span>Залишилось</span>
            <strong>{stats.remainingMoves}</strong>
          </div>
          <div>
            <span>Фактичні ходи</span>
            <strong>{stats.actualMoves}</strong>
          </div>
        </div>
        <div className="timer-actions">
          <button type="button" onClick={onToggleTimer}>
            {isRunning ? 'Пауза' : 'Старт'}
          </button>
          <button type="button" onClick={onResetTimer}>
            Скинути час
          </button>
          <button type="button" onClick={onResetStats}>
            Скинути статистику
          </button>
        </div>
      </div>
    </aside>
  )
}
