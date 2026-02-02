import { useState, useCallback } from 'react'
import { useForm } from '@inertiajs/react'
import {
  XMarkIcon,
  TrashIcon,
  ArrowPathIcon,
  BuildingOffice2Icon,
} from '@heroicons/react/24/outline'
import clsx from 'clsx'
import type { Building, RoofShape } from '@/types'

interface BuildingEditorProps {
  building: Building
  onSave: (building: Partial<Building>) => void
  onDelete: (buildingId: number) => void
  onClose: () => void
  className?: string
}

const ROOF_SHAPES: { value: RoofShape; label: string }[] = [
  { value: 'flat', label: 'Flat' },
  { value: 'gabled', label: 'Gabled' },
  { value: 'hipped', label: 'Hipped' },
  { value: 'pyramidal', label: 'Pyramidal' },
  { value: 'dome', label: 'Dome' },
  { value: 'mansard', label: 'Mansard' },
  { value: 'gambrel', label: 'Gambrel' },
  { value: 'round', label: 'Round' },
  { value: 'onion', label: 'Onion' },
]

const BUILDING_TYPES = [
  'residential',
  'commercial',
  'industrial',
  'religious',
  'civic',
  'military',
  'educational',
]

const MATERIALS = [
  'stone',
  'brick',
  'wood',
  'concrete',
  'marble',
  'adobe',
  'steel',
  'glass',
]

export default function BuildingEditor({
  building,
  onSave,
  onDelete,
  onClose,
  className,
}: BuildingEditorProps) {
  const [isDeleting, setIsDeleting] = useState(false)

  const { data, setData, processing } = useForm({
    name: building.name || '',
    height: building.height || 10,
    levels: building.levels || 3,
    roof_shape: building.roof_shape || 'flat',
    building_type: building.building_type || 'residential',
    color: building.color || '#6B7280',
    material: building.material || 'stone',
    architectural_style: building.architectural_style || '',
    year_built: building.year_built || null,
  })

  const handleSave = useCallback(() => {
    onSave({
      id: building.id,
      ...data,
    })
  }, [data, building.id, onSave])

  const handleDelete = useCallback(() => {
    if (isDeleting) {
      onDelete(building.id)
    } else {
      setIsDeleting(true)
      // Reset after 3 seconds
      setTimeout(() => setIsDeleting(false), 3000)
    }
  }, [isDeleting, building.id, onDelete])

  return (
    <div className={clsx('bg-gray-800 rounded-lg', className)}>
      {/* Header */}
      <div className="flex items-center justify-between p-4 border-b border-gray-700">
        <div className="flex items-center gap-2">
          <BuildingOffice2Icon className="h-5 w-5 text-gray-400" />
          <h3 className="font-medium text-white">Edit Building</h3>
        </div>
        <button
          onClick={onClose}
          className="p-1 text-gray-400 hover:text-white transition-colors"
        >
          <XMarkIcon className="h-5 w-5" />
        </button>
      </div>

      {/* Form */}
      <div className="p-4 space-y-4 max-h-[60vh] overflow-y-auto">
        {/* Name */}
        <div>
          <label className="block text-sm font-medium text-gray-300 mb-1">
            Name
          </label>
          <input
            type="text"
            value={data.name}
            onChange={(e) => setData('name', e.target.value)}
            placeholder="Building name"
            className="w-full bg-gray-700 border border-gray-600 rounded-lg px-3 py-2 text-white placeholder-gray-400 focus:outline-none focus:ring-2 focus:ring-indigo-500"
          />
        </div>

        {/* Height and Levels */}
        <div className="grid grid-cols-2 gap-4">
          <div>
            <label className="block text-sm font-medium text-gray-300 mb-1">
              Height (m)
            </label>
            <input
              type="number"
              value={data.height}
              onChange={(e) => setData('height', parseFloat(e.target.value))}
              min={1}
              max={500}
              className="w-full bg-gray-700 border border-gray-600 rounded-lg px-3 py-2 text-white focus:outline-none focus:ring-2 focus:ring-indigo-500"
            />
          </div>
          <div>
            <label className="block text-sm font-medium text-gray-300 mb-1">
              Levels
            </label>
            <input
              type="number"
              value={data.levels}
              onChange={(e) => setData('levels', parseInt(e.target.value, 10))}
              min={1}
              max={100}
              className="w-full bg-gray-700 border border-gray-600 rounded-lg px-3 py-2 text-white focus:outline-none focus:ring-2 focus:ring-indigo-500"
            />
          </div>
        </div>

        {/* Roof Shape */}
        <div>
          <label className="block text-sm font-medium text-gray-300 mb-1">
            Roof Shape
          </label>
          <div className="grid grid-cols-3 gap-2">
            {ROOF_SHAPES.map((shape) => (
              <button
                key={shape.value}
                onClick={() => setData('roof_shape', shape.value)}
                className={clsx(
                  'px-2 py-1.5 text-xs rounded-lg transition-colors',
                  data.roof_shape === shape.value
                    ? 'bg-indigo-600 text-white'
                    : 'bg-gray-700 text-gray-300 hover:bg-gray-600'
                )}
              >
                {shape.label}
              </button>
            ))}
          </div>
        </div>

        {/* Building Type */}
        <div>
          <label className="block text-sm font-medium text-gray-300 mb-1">
            Building Type
          </label>
          <select
            value={data.building_type}
            onChange={(e) => setData('building_type', e.target.value)}
            className="w-full bg-gray-700 border border-gray-600 rounded-lg px-3 py-2 text-white focus:outline-none focus:ring-2 focus:ring-indigo-500"
          >
            {BUILDING_TYPES.map((type) => (
              <option key={type} value={type}>
                {type.charAt(0).toUpperCase() + type.slice(1)}
              </option>
            ))}
          </select>
        </div>

        {/* Material */}
        <div>
          <label className="block text-sm font-medium text-gray-300 mb-1">
            Material
          </label>
          <select
            value={data.material}
            onChange={(e) => setData('material', e.target.value)}
            className="w-full bg-gray-700 border border-gray-600 rounded-lg px-3 py-2 text-white focus:outline-none focus:ring-2 focus:ring-indigo-500"
          >
            {MATERIALS.map((material) => (
              <option key={material} value={material}>
                {material.charAt(0).toUpperCase() + material.slice(1)}
              </option>
            ))}
          </select>
        </div>

        {/* Color */}
        <div>
          <label className="block text-sm font-medium text-gray-300 mb-1">
            Color
          </label>
          <div className="flex gap-2">
            <input
              type="color"
              value={data.color}
              onChange={(e) => setData('color', e.target.value)}
              className="h-10 w-14 bg-gray-700 border border-gray-600 rounded-lg cursor-pointer"
            />
            <input
              type="text"
              value={data.color}
              onChange={(e) => setData('color', e.target.value)}
              className="flex-1 bg-gray-700 border border-gray-600 rounded-lg px-3 py-2 text-white focus:outline-none focus:ring-2 focus:ring-indigo-500 font-mono text-sm"
            />
          </div>
        </div>

        {/* Architectural Style */}
        <div>
          <label className="block text-sm font-medium text-gray-300 mb-1">
            Architectural Style
          </label>
          <input
            type="text"
            value={data.architectural_style}
            onChange={(e) => setData('architectural_style', e.target.value)}
            placeholder="e.g., Gothic, Romanesque, Byzantine"
            className="w-full bg-gray-700 border border-gray-600 rounded-lg px-3 py-2 text-white placeholder-gray-400 focus:outline-none focus:ring-2 focus:ring-indigo-500"
          />
        </div>

        {/* Year Built */}
        <div>
          <label className="block text-sm font-medium text-gray-300 mb-1">
            Year Built
          </label>
          <input
            type="number"
            value={data.year_built || ''}
            onChange={(e) => setData('year_built', e.target.value ? parseInt(e.target.value, 10) : null)}
            placeholder="e.g., 1200 or -500 for BCE"
            className="w-full bg-gray-700 border border-gray-600 rounded-lg px-3 py-2 text-white placeholder-gray-400 focus:outline-none focus:ring-2 focus:ring-indigo-500"
          />
        </div>

        {/* OSM Info (read-only) */}
        {building.osm_id && (
          <div className="p-3 bg-gray-700/50 rounded-lg">
            <p className="text-xs text-gray-400">
              <span className="font-medium">OSM ID:</span> {building.osm_id}
            </p>
            {building.source === 'osm' && (
              <p className="text-xs text-gray-500 mt-1">
                Imported from OpenStreetMap
              </p>
            )}
          </div>
        )}
      </div>

      {/* Actions */}
      <div className="flex gap-2 p-4 border-t border-gray-700">
        <button
          onClick={handleDelete}
          className={clsx(
            'flex items-center gap-1 px-3 py-2 rounded-lg transition-colors',
            isDeleting
              ? 'bg-red-600 text-white'
              : 'bg-red-900/50 text-red-300 hover:bg-red-900'
          )}
        >
          <TrashIcon className="h-4 w-4" />
          {isDeleting ? 'Confirm Delete' : 'Delete'}
        </button>
        <button
          onClick={handleSave}
          disabled={processing}
          className="flex-1 flex items-center justify-center gap-1 px-3 py-2 bg-indigo-600 text-white rounded-lg hover:bg-indigo-500 disabled:opacity-50"
        >
          {processing ? (
            <ArrowPathIcon className="h-4 w-4 animate-spin" />
          ) : null}
          Save Changes
        </button>
      </div>
    </div>
  )
}
