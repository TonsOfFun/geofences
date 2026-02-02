import { useState, useCallback } from 'react'
import { Head, router } from '@inertiajs/react'
import {
  PencilIcon,
  TrashIcon,
  ArrowDownTrayIcon,
  ArrowUpTrayIcon,
  PlusIcon,
  Squares2X2Icon,
} from '@heroicons/react/24/outline'
import clsx from 'clsx'
import type { PageProps, Map, Geofence, Building, HistoricalPeriod } from '@/types'
import MapView from '@/components/maps/MapView'
import TimelineSlider from '@/components/timeline/TimelineSlider'
import PolygonDrawer from '@/components/geofences/PolygonDrawer'
import BuildingEditor from '@/components/buildings/BuildingEditor'
import STLDropzone from '@/components/uploads/STLDropzone'

interface Props extends PageProps {
  map: Map & { center_geojson: any; bounding_box: { sw: number[]; ne: number[] } | null }
  geofences: (Geofence & { to_geojson_feature: any })[]
  buildings: (Building & { to_geojson_feature: any })[]
  historical_periods: HistoricalPeriod[]
}

type ToolMode = 'view' | 'draw' | 'upload' | 'edit'

export default function MapShow({
  map,
  geofences,
  buildings,
  historical_periods,
}: Props) {
  // State
  const [currentYear, setCurrentYear] = useState(new Date().getFullYear())
  const [toolMode, setToolMode] = useState<ToolMode>('view')
  const [selectedGeofence, setSelectedGeofence] = useState<Geofence | null>(null)
  const [selectedBuilding, setSelectedBuilding] = useState<Building | null>(null)
  const [showTimeline, setShowTimeline] = useState(true)

  // Filter geofences by year
  const filteredGeofences = geofences.filter(g => {
    if (!g.start_year && !g.end_year) return true
    if (g.start_year && currentYear < g.start_year) return false
    if (g.end_year && currentYear > g.end_year) return false
    return true
  })

  // Filter buildings by geofence
  const filteredBuildings = buildings.filter(b =>
    filteredGeofences.some(g => g.id === b.geofence_id)
  )

  // Calculate map center
  const mapCenter: [number, number] = map.center_geojson
    ? [map.center_geojson.coordinates[0], map.center_geojson.coordinates[1]]
    : [0, 20]

  // Handlers
  const handleGeofenceClick = useCallback((geofence: Geofence) => {
    setSelectedGeofence(geofence)
    setSelectedBuilding(null)
  }, [])

  const handleBuildingClick = useCallback((building: Building) => {
    setSelectedBuilding(building)
    setToolMode('edit')
  }, [])

  const handleMapClick = useCallback((lngLat: { lng: number; lat: number }) => {
    if (toolMode === 'view') {
      setSelectedGeofence(null)
      setSelectedBuilding(null)
    }
  }, [toolMode])

  const handlePolygonComplete = useCallback((coordinates: [number, number][]) => {
    // Create new geofence via API
    router.post(`/maps/${map.id}/geofences`, {
      geofence: {
        name: 'New Geofence',
        boundary: {
          type: 'Polygon',
          coordinates: [coordinates],
        },
      },
    })
    setToolMode('view')
  }, [map.id])

  const handleBuildingSave = useCallback((buildingData: Partial<Building>) => {
    if (!selectedBuilding || !selectedGeofence) return

    router.patch(`/maps/${map.id}/geofences/${selectedGeofence.id}/buildings/${selectedBuilding.id}`, {
      building: buildingData,
    })
    setSelectedBuilding(null)
    setToolMode('view')
  }, [map.id, selectedBuilding, selectedGeofence])

  const handleBuildingDelete = useCallback((buildingId: number) => {
    if (!selectedGeofence) return

    router.delete(`/maps/${map.id}/geofences/${selectedGeofence.id}/buildings/${buildingId}`)
    setSelectedBuilding(null)
    setToolMode('view')
  }, [map.id, selectedGeofence])

  const handleSTLUpload = useCallback((file: File) => {
    // TODO: Upload STL and create landmark
    console.log('Uploading STL:', file.name)
  }, [])

  // Use fullscreen layout for map view
  MapShow.layout = (page: React.ReactNode) => (
    <div className="h-screen bg-gray-900">{page}</div>
  )

  return (
    <>
      <Head title={map.name} />

      <div className="h-full flex">
        {/* Left sidebar */}
        <div className="w-80 bg-gray-800 border-r border-gray-700 flex flex-col">
          {/* Map header */}
          <div className="p-4 border-b border-gray-700">
            <h1 className="text-lg font-bold text-white truncate">{map.name}</h1>
            {map.description && (
              <p className="text-sm text-gray-400 mt-1 line-clamp-2">{map.description}</p>
            )}
          </div>

          {/* Toolbar */}
          <div className="p-4 border-b border-gray-700">
            <div className="grid grid-cols-4 gap-2">
              <button
                onClick={() => setToolMode('draw')}
                className={clsx(
                  'flex flex-col items-center justify-center p-2 rounded-lg transition-colors',
                  toolMode === 'draw'
                    ? 'bg-indigo-600 text-white'
                    : 'bg-gray-700 text-gray-300 hover:bg-gray-600'
                )}
                title="Draw polygon"
              >
                <PlusIcon className="h-5 w-5" />
                <span className="text-xs mt-1">Draw</span>
              </button>
              <button
                onClick={() => setToolMode('upload')}
                className={clsx(
                  'flex flex-col items-center justify-center p-2 rounded-lg transition-colors',
                  toolMode === 'upload'
                    ? 'bg-indigo-600 text-white'
                    : 'bg-gray-700 text-gray-300 hover:bg-gray-600'
                )}
                title="Upload STL"
              >
                <ArrowUpTrayIcon className="h-5 w-5" />
                <span className="text-xs mt-1">Upload</span>
              </button>
              <a
                href={`/maps/${map.id}/export_geojson.json`}
                className="flex flex-col items-center justify-center p-2 rounded-lg bg-gray-700 text-gray-300 hover:bg-gray-600 transition-colors"
                title="Export GeoJSON"
              >
                <ArrowDownTrayIcon className="h-5 w-5" />
                <span className="text-xs mt-1">Export</span>
              </a>
              <button
                onClick={() => setShowTimeline(!showTimeline)}
                className={clsx(
                  'flex flex-col items-center justify-center p-2 rounded-lg transition-colors',
                  showTimeline
                    ? 'bg-indigo-600 text-white'
                    : 'bg-gray-700 text-gray-300 hover:bg-gray-600'
                )}
                title="Toggle timeline"
              >
                <Squares2X2Icon className="h-5 w-5" />
                <span className="text-xs mt-1">Timeline</span>
              </button>
            </div>
          </div>

          {/* Tool panels */}
          <div className="flex-1 overflow-y-auto p-4">
            {toolMode === 'draw' && (
              <PolygonDrawer
                onPolygonComplete={handlePolygonComplete}
                onCancel={() => setToolMode('view')}
              />
            )}

            {toolMode === 'upload' && (
              <STLDropzone
                onUpload={handleSTLUpload}
                onCancel={() => setToolMode('view')}
              />
            )}

            {toolMode === 'edit' && selectedBuilding && (
              <BuildingEditor
                building={selectedBuilding}
                onSave={handleBuildingSave}
                onDelete={handleBuildingDelete}
                onClose={() => {
                  setSelectedBuilding(null)
                  setToolMode('view')
                }}
              />
            )}

            {toolMode === 'view' && (
              <>
                {/* Geofences list */}
                <h3 className="text-sm font-medium text-gray-400 mb-2">
                  Geofences ({filteredGeofences.length})
                </h3>
                <div className="space-y-2">
                  {filteredGeofences.map((geofence) => (
                    <button
                      key={geofence.id}
                      onClick={() => handleGeofenceClick(geofence)}
                      className={clsx(
                        'w-full text-left p-3 rounded-lg transition-colors',
                        selectedGeofence?.id === geofence.id
                          ? 'bg-indigo-600'
                          : 'bg-gray-700 hover:bg-gray-600'
                      )}
                    >
                      <div className="flex items-center justify-between">
                        <span className="font-medium text-white truncate">
                          {geofence.name}
                        </span>
                        {geofence.curated && (
                          <span className="text-xs bg-green-900 text-green-300 px-1.5 py-0.5 rounded">
                            Curated
                          </span>
                        )}
                      </div>
                      {geofence.start_year && (
                        <p className="text-xs text-gray-400 mt-1">
                          {geofence.start_year < 0
                            ? `${Math.abs(geofence.start_year)} BCE`
                            : `${geofence.start_year} CE`}
                          {geofence.end_year && ` - ${geofence.end_year < 0
                            ? `${Math.abs(geofence.end_year)} BCE`
                            : `${geofence.end_year} CE`}`}
                        </p>
                      )}
                    </button>
                  ))}

                  {filteredGeofences.length === 0 && (
                    <p className="text-sm text-gray-500 text-center py-4">
                      No geofences for this time period.
                    </p>
                  )}
                </div>
              </>
            )}
          </div>

          {/* Timeline slider */}
          {showTimeline && (
            <div className="p-4 border-t border-gray-700">
              <TimelineSlider
                currentYear={currentYear}
                onYearChange={setCurrentYear}
                periods={historical_periods}
                minYear={-3000}
                maxYear={new Date().getFullYear()}
              />
            </div>
          )}
        </div>

        {/* Map view */}
        <div className="flex-1 relative">
          <MapView
            center={mapCenter}
            zoom={map.default_zoom}
            geofences={filteredGeofences}
            buildings={filteredBuildings}
            selectedGeofenceId={selectedGeofence?.id}
            selectedBuildingId={selectedBuilding?.id}
            onGeofenceClick={handleGeofenceClick}
            onBuildingClick={handleBuildingClick}
            onMapClick={handleMapClick}
          />

          {/* Selected geofence info */}
          {selectedGeofence && toolMode === 'view' && (
            <div className="absolute bottom-4 left-4 right-4 max-w-md bg-gray-800 rounded-lg p-4 shadow-lg">
              <div className="flex items-start justify-between">
                <div>
                  <h3 className="font-medium text-white">{selectedGeofence.name}</h3>
                  {selectedGeofence.description && (
                    <p className="text-sm text-gray-400 mt-1">{selectedGeofence.description}</p>
                  )}
                </div>
                <div className="flex gap-2">
                  <button className="p-2 text-gray-400 hover:text-white transition-colors">
                    <PencilIcon className="h-4 w-4" />
                  </button>
                  <button className="p-2 text-gray-400 hover:text-red-400 transition-colors">
                    <TrashIcon className="h-4 w-4" />
                  </button>
                </div>
              </div>
            </div>
          )}
        </div>
      </div>
    </>
  )
}
