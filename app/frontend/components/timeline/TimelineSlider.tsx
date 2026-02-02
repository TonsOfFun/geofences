import { useState, useCallback, useMemo } from 'react'
import { format } from 'date-fns'
import clsx from 'clsx'
import type { HistoricalPeriod } from '@/types'

interface TimelineSliderProps {
  minYear?: number
  maxYear?: number
  currentYear: number
  periods?: HistoricalPeriod[]
  onYearChange: (year: number) => void
  showLabels?: boolean
  className?: string
}

// Format year for display
function formatYear(year: number): string {
  if (year < 0) {
    return `${Math.abs(year)} BCE`
  }
  return `${year} CE`
}

// Era presets
const ERA_PRESETS = [
  { name: 'Ancient', year: -500 },
  { name: 'Classical', year: 100 },
  { name: 'Medieval', year: 1000 },
  { name: 'Renaissance', year: 1500 },
  { name: 'Modern', year: 1800 },
  { name: 'Present', year: new Date().getFullYear() },
]

export default function TimelineSlider({
  minYear = -3000,
  maxYear = new Date().getFullYear(),
  currentYear,
  periods = [],
  onYearChange,
  showLabels = true,
  className,
}: TimelineSliderProps) {
  const [isDragging, setIsDragging] = useState(false)

  // Calculate the position percentage for a given year
  const yearToPercent = useCallback((year: number) => {
    return ((year - minYear) / (maxYear - minYear)) * 100
  }, [minYear, maxYear])

  // Calculate year from position percentage
  const percentToYear = useCallback((percent: number) => {
    return Math.round(minYear + (percent / 100) * (maxYear - minYear))
  }, [minYear, maxYear])

  // Handle slider change
  const handleChange = useCallback((e: React.ChangeEvent<HTMLInputElement>) => {
    const year = parseInt(e.target.value, 10)
    onYearChange(year)
  }, [onYearChange])

  // Jump to era preset
  const jumpToEra = useCallback((year: number) => {
    onYearChange(Math.max(minYear, Math.min(maxYear, year)))
  }, [onYearChange, minYear, maxYear])

  // Period markers with positions
  const periodMarkers = useMemo(() => {
    return periods.map(period => ({
      ...period,
      startPercent: period.start_year ? yearToPercent(period.start_year) : 0,
      endPercent: period.end_year ? yearToPercent(period.end_year) : 100,
    }))
  }, [periods, yearToPercent])

  const currentPercent = yearToPercent(currentYear)

  return (
    <div className={clsx('bg-gray-800 rounded-lg p-4', className)}>
      {/* Current year display */}
      <div className="flex items-center justify-between mb-4">
        <h3 className="text-sm font-medium text-gray-400">Timeline</h3>
        <div className="text-xl font-bold text-white">
          {formatYear(currentYear)}
        </div>
      </div>

      {/* Era presets */}
      <div className="flex flex-wrap gap-2 mb-4">
        {ERA_PRESETS.map((preset) => (
          <button
            key={preset.name}
            onClick={() => jumpToEra(preset.year)}
            className={clsx(
              'px-2 py-1 text-xs rounded transition-colors',
              preset.year === currentYear
                ? 'bg-indigo-600 text-white'
                : 'bg-gray-700 text-gray-300 hover:bg-gray-600'
            )}
          >
            {preset.name}
          </button>
        ))}
      </div>

      {/* Timeline track with period markers */}
      <div className="relative h-8 mb-2">
        {/* Period background markers */}
        {periodMarkers.map((period, index) => (
          <div
            key={period.id}
            className="absolute h-2 rounded-full opacity-50"
            style={{
              left: `${period.startPercent}%`,
              width: `${period.endPercent - period.startPercent}%`,
              top: '12px',
              backgroundColor: `hsl(${(index * 60) % 360}, 70%, 50%)`,
            }}
            title={period.name}
          />
        ))}

        {/* Current position indicator */}
        <div
          className="absolute w-1 h-8 bg-indigo-500 rounded-full transition-all"
          style={{ left: `${currentPercent}%`, transform: 'translateX(-50%)' }}
        />
      </div>

      {/* Slider input */}
      <input
        type="range"
        min={minYear}
        max={maxYear}
        value={currentYear}
        onChange={handleChange}
        onMouseDown={() => setIsDragging(true)}
        onMouseUp={() => setIsDragging(false)}
        className="w-full h-2 bg-gray-700 rounded-full appearance-none cursor-pointer
          [&::-webkit-slider-thumb]:appearance-none
          [&::-webkit-slider-thumb]:w-4
          [&::-webkit-slider-thumb]:h-4
          [&::-webkit-slider-thumb]:bg-indigo-500
          [&::-webkit-slider-thumb]:rounded-full
          [&::-webkit-slider-thumb]:cursor-pointer
          [&::-webkit-slider-thumb]:hover:bg-indigo-400
          [&::-webkit-slider-thumb]:transition-colors"
      />

      {/* Year labels */}
      {showLabels && (
        <div className="flex justify-between mt-2 text-xs text-gray-500">
          <span>{formatYear(minYear)}</span>
          <span>{formatYear(Math.round((minYear + maxYear) / 2))}</span>
          <span>{formatYear(maxYear)}</span>
        </div>
      )}

      {/* Period legend */}
      {periods.length > 0 && (
        <div className="mt-4 pt-4 border-t border-gray-700">
          <h4 className="text-xs font-medium text-gray-400 mb-2">Periods</h4>
          <div className="flex flex-wrap gap-2">
            {periodMarkers.map((period, index) => (
              <button
                key={period.id}
                onClick={() => jumpToEra(period.start_year || minYear)}
                className="flex items-center gap-1 text-xs text-gray-300 hover:text-white transition-colors"
              >
                <div
                  className="w-2 h-2 rounded-full"
                  style={{ backgroundColor: `hsl(${(index * 60) % 360}, 70%, 50%)` }}
                />
                {period.name}
              </button>
            ))}
          </div>
        </div>
      )}
    </div>
  )
}
