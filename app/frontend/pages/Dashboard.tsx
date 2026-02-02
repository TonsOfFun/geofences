import { Head } from '@inertiajs/react'
import type { PageProps, Map } from '@/types'
import { MapIcon, ClockIcon, CubeIcon, PlusIcon } from '@heroicons/react/24/outline'

interface Props extends PageProps {
  maps: Map[]
  stats: {
    total_maps: number
    total_geofences: number
    total_buildings: number
  }
}

export default function Dashboard({ maps, stats }: Props) {
  return (
    <>
      <Head title="Dashboard" />

      <div className="p-6">
        {/* Header */}
        <div className="mb-8">
          <h1 className="text-3xl font-bold">Dashboard</h1>
          <p className="mt-2 text-gray-400">
            Create and manage historical maps with 2D/3D visualization
          </p>
        </div>

        {/* Stats */}
        <div className="grid grid-cols-1 gap-6 sm:grid-cols-3 mb-8">
          <div className="bg-gray-800 rounded-lg p-6">
            <div className="flex items-center">
              <MapIcon className="h-8 w-8 text-indigo-400" />
              <div className="ml-4">
                <p className="text-sm text-gray-400">Total Maps</p>
                <p className="text-2xl font-bold">{stats.total_maps}</p>
              </div>
            </div>
          </div>
          <div className="bg-gray-800 rounded-lg p-6">
            <div className="flex items-center">
              <ClockIcon className="h-8 w-8 text-purple-400" />
              <div className="ml-4">
                <p className="text-sm text-gray-400">Geofences</p>
                <p className="text-2xl font-bold">{stats.total_geofences}</p>
              </div>
            </div>
          </div>
          <div className="bg-gray-800 rounded-lg p-6">
            <div className="flex items-center">
              <CubeIcon className="h-8 w-8 text-cyan-400" />
              <div className="ml-4">
                <p className="text-sm text-gray-400">3D Buildings</p>
                <p className="text-2xl font-bold">{stats.total_buildings}</p>
              </div>
            </div>
          </div>
        </div>

        {/* Quick Actions */}
        <div className="mb-8">
          <h2 className="text-xl font-semibold mb-4">Quick Actions</h2>
          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
            <button className="flex items-center justify-center gap-2 bg-indigo-600 hover:bg-indigo-700 rounded-lg p-4 transition-colors">
              <PlusIcon className="h-5 w-5" />
              <span>New Map</span>
            </button>
            <button className="flex items-center justify-center gap-2 bg-gray-700 hover:bg-gray-600 rounded-lg p-4 transition-colors">
              <ClockIcon className="h-5 w-5" />
              <span>Browse Timeline</span>
            </button>
            <button className="flex items-center justify-center gap-2 bg-gray-700 hover:bg-gray-600 rounded-lg p-4 transition-colors">
              <CubeIcon className="h-5 w-5" />
              <span>Upload STL</span>
            </button>
            <button className="flex items-center justify-center gap-2 bg-gray-700 hover:bg-gray-600 rounded-lg p-4 transition-colors">
              <MapIcon className="h-5 w-5" />
              <span>Import GeoJSON</span>
            </button>
          </div>
        </div>

        {/* Recent Maps */}
        <div>
          <h2 className="text-xl font-semibold mb-4">Recent Maps</h2>
          {maps.length === 0 ? (
            <div className="bg-gray-800 rounded-lg p-8 text-center">
              <MapIcon className="h-12 w-12 mx-auto text-gray-600 mb-4" />
              <h3 className="text-lg font-medium mb-2">No maps yet</h3>
              <p className="text-gray-400 mb-4">
                Create your first map to start visualizing historical geofences
              </p>
              <button className="bg-indigo-600 hover:bg-indigo-700 px-4 py-2 rounded-lg transition-colors">
                Create Map
              </button>
            </div>
          ) : (
            <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
              {maps.map((map) => (
                <div key={map.id} className="bg-gray-800 rounded-lg p-4 hover:bg-gray-750 transition-colors cursor-pointer">
                  <div className="aspect-video bg-gray-700 rounded-lg mb-3 flex items-center justify-center">
                    <MapIcon className="h-8 w-8 text-gray-500" />
                  </div>
                  <h3 className="font-medium">{map.name}</h3>
                  <p className="text-sm text-gray-400 mt-1">{map.description || 'No description'}</p>
                  <div className="flex items-center gap-2 mt-2 text-xs text-gray-500">
                    <span className={`px-2 py-0.5 rounded ${
                      map.status === 'published' ? 'bg-green-900 text-green-300' :
                      map.status === 'draft' ? 'bg-yellow-900 text-yellow-300' :
                      'bg-gray-700 text-gray-400'
                    }`}>
                      {map.status}
                    </span>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      </div>
    </>
  )
}
