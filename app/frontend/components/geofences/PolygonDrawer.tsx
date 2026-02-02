import { useState, useCallback } from 'react'
import {
  CursorArrowRaysIcon,
  PencilIcon,
  TrashIcon,
  CheckIcon,
  XMarkIcon,
} from '@heroicons/react/24/outline'
import clsx from 'clsx'
import type { PolygonPreset } from '@/types'

interface PolygonDrawerProps {
  onPolygonComplete: (coordinates: [number, number][]) => void
  onCancel?: () => void
  isDrawing?: boolean
  className?: string
}

// Shape presets
const SHAPE_PRESETS: { id: PolygonPreset; name: string; sides: number }[] = [
  { id: 'triangle', name: 'Triangle', sides: 3 },
  { id: 'square', name: 'Square', sides: 4 },
  { id: 'pentagon', name: 'Pentagon', sides: 5 },
  { id: 'hexagon', name: 'Hexagon', sides: 6 },
  { id: 'heptagon', name: 'Heptagon', sides: 7 },
  { id: 'octagon', name: 'Octagon', sides: 8 },
  { id: 'custom', name: 'Freehand', sides: 0 },
]

// Generate regular polygon points
function generateRegularPolygon(
  center: [number, number],
  radius: number,
  sides: number
): [number, number][] {
  const points: [number, number][] = []
  const angleStep = (2 * Math.PI) / sides

  for (let i = 0; i < sides; i++) {
    const angle = angleStep * i - Math.PI / 2 // Start from top
    const x = center[0] + radius * Math.cos(angle) * (1 / Math.cos(center[1] * Math.PI / 180))
    const y = center[1] + radius * Math.sin(angle)
    points.push([x, y])
  }

  // Close the polygon
  points.push(points[0])
  return points
}

export default function PolygonDrawer({
  onPolygonComplete,
  onCancel,
  isDrawing = false,
  className,
}: PolygonDrawerProps) {
  const [mode, setMode] = useState<'select' | 'preset' | 'draw'>('select')
  const [selectedPreset, setSelectedPreset] = useState<PolygonPreset | null>(null)
  const [drawPoints, setDrawPoints] = useState<[number, number][]>([])
  const [presetCenter, setPresetCenter] = useState<[number, number] | null>(null)
  const [presetRadius, setPresetRadius] = useState<number>(0.01) // ~1km at equator

  // Handle preset shape selection
  const handlePresetSelect = useCallback((preset: PolygonPreset) => {
    setSelectedPreset(preset)
    if (preset === 'custom') {
      setMode('draw')
      setDrawPoints([])
    } else {
      setMode('preset')
    }
  }, [])

  // Handle map click for placing preset or drawing
  const handleMapClick = useCallback((lngLat: { lng: number; lat: number }) => {
    if (mode === 'preset' && selectedPreset && selectedPreset !== 'custom') {
      const preset = SHAPE_PRESETS.find(p => p.id === selectedPreset)
      if (preset) {
        const points = generateRegularPolygon(
          [lngLat.lng, lngLat.lat],
          presetRadius,
          preset.sides
        )
        onPolygonComplete(points)
        resetState()
      }
    } else if (mode === 'draw') {
      setDrawPoints(prev => [...prev, [lngLat.lng, lngLat.lat]])
    }
  }, [mode, selectedPreset, presetRadius, onPolygonComplete])

  // Complete freehand drawing
  const completeDrawing = useCallback(() => {
    if (drawPoints.length >= 3) {
      // Close the polygon
      const closedPoints = [...drawPoints, drawPoints[0]]
      onPolygonComplete(closedPoints)
      resetState()
    }
  }, [drawPoints, onPolygonComplete])

  // Cancel drawing
  const cancelDrawing = useCallback(() => {
    resetState()
    onCancel?.()
  }, [onCancel])

  // Reset state
  const resetState = () => {
    setMode('select')
    setSelectedPreset(null)
    setDrawPoints([])
    setPresetCenter(null)
  }

  // Remove last point in freehand mode
  const removeLastPoint = useCallback(() => {
    setDrawPoints(prev => prev.slice(0, -1))
  }, [])

  return (
    <div className={clsx('bg-gray-800 rounded-lg p-4', className)}>
      <h3 className="text-sm font-medium text-gray-400 mb-3">Draw Polygon</h3>

      {/* Shape presets */}
      <div className="grid grid-cols-4 gap-2 mb-4">
        {SHAPE_PRESETS.map((preset) => (
          <button
            key={preset.id}
            onClick={() => handlePresetSelect(preset.id)}
            className={clsx(
              'flex flex-col items-center justify-center p-2 rounded-lg transition-colors',
              selectedPreset === preset.id
                ? 'bg-indigo-600 text-white'
                : 'bg-gray-700 text-gray-300 hover:bg-gray-600'
            )}
          >
            {preset.id === 'custom' ? (
              <PencilIcon className="h-5 w-5 mb-1" />
            ) : (
              <ShapeIcon sides={preset.sides} className="h-5 w-5 mb-1" />
            )}
            <span className="text-xs">{preset.name}</span>
          </button>
        ))}
      </div>

      {/* Radius control for preset shapes */}
      {mode === 'preset' && (
        <div className="mb-4">
          <label className="block text-xs text-gray-400 mb-1">
            Size (radius in degrees)
          </label>
          <input
            type="range"
            min={0.001}
            max={0.1}
            step={0.001}
            value={presetRadius}
            onChange={(e) => setPresetRadius(parseFloat(e.target.value))}
            className="w-full h-2 bg-gray-700 rounded-full appearance-none cursor-pointer"
          />
          <div className="text-xs text-gray-500 mt-1">
            ~{Math.round(presetRadius * 111)}km
          </div>
        </div>
      )}

      {/* Drawing instructions */}
      {mode === 'draw' && (
        <div className="mb-4 p-3 bg-gray-700 rounded-lg">
          <p className="text-sm text-gray-300">
            Click on the map to add points. {drawPoints.length} point(s) added.
          </p>
          <p className="text-xs text-gray-400 mt-1">
            Minimum 3 points required to complete.
          </p>
        </div>
      )}

      {/* Action buttons */}
      <div className="flex gap-2">
        {mode === 'draw' && (
          <>
            <button
              onClick={removeLastPoint}
              disabled={drawPoints.length === 0}
              className="flex-1 flex items-center justify-center gap-1 px-3 py-2 bg-gray-700 text-gray-300 rounded-lg hover:bg-gray-600 disabled:opacity-50 disabled:cursor-not-allowed"
            >
              <TrashIcon className="h-4 w-4" />
              Undo
            </button>
            <button
              onClick={completeDrawing}
              disabled={drawPoints.length < 3}
              className="flex-1 flex items-center justify-center gap-1 px-3 py-2 bg-indigo-600 text-white rounded-lg hover:bg-indigo-500 disabled:opacity-50 disabled:cursor-not-allowed"
            >
              <CheckIcon className="h-4 w-4" />
              Complete
            </button>
          </>
        )}
        {(mode === 'preset' || mode === 'draw') && (
          <button
            onClick={cancelDrawing}
            className="flex items-center justify-center gap-1 px-3 py-2 bg-red-900/50 text-red-300 rounded-lg hover:bg-red-900"
          >
            <XMarkIcon className="h-4 w-4" />
            Cancel
          </button>
        )}
      </div>

      {/* Instructions */}
      {mode === 'select' && (
        <p className="text-xs text-gray-500 mt-3">
          Select a shape above to place on the map, or choose freehand to draw custom boundaries.
        </p>
      )}
      {mode === 'preset' && (
        <p className="text-xs text-gray-500 mt-3">
          Click on the map to place your {selectedPreset} shape.
        </p>
      )}
    </div>
  )
}

// Simple shape icon component
function ShapeIcon({ sides, className }: { sides: number; className?: string }) {
  const points = Array.from({ length: sides }, (_, i) => {
    const angle = (2 * Math.PI * i) / sides - Math.PI / 2
    const x = 12 + 10 * Math.cos(angle)
    const y = 12 + 10 * Math.sin(angle)
    return `${x},${y}`
  }).join(' ')

  return (
    <svg viewBox="0 0 24 24" className={className} fill="none" stroke="currentColor" strokeWidth="2">
      <polygon points={points} />
    </svg>
  )
}
