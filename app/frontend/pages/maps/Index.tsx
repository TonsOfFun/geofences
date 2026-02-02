import { Head, Link, router } from '@inertiajs/react'
import { useState } from 'react'
import {
  MapIcon,
  PlusIcon,
  MagnifyingGlassIcon,
  FunnelIcon,
} from '@heroicons/react/24/outline'
import clsx from 'clsx'
import type { PageProps, Map } from '@/types'

interface Props extends PageProps {
  maps: (Map & { center_geojson: any })[]
}

export default function MapsIndex({ maps }: Props) {
  const [searchQuery, setSearchQuery] = useState('')
  const [statusFilter, setStatusFilter] = useState<string | null>(null)

  // Filter maps
  const filteredMaps = maps.filter(map => {
    const matchesSearch = map.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
      map.description?.toLowerCase().includes(searchQuery.toLowerCase())
    const matchesStatus = !statusFilter || map.status === statusFilter
    return matchesSearch && matchesStatus
  })

  const handleCreateMap = () => {
    router.get('/maps/new')
  }

  return (
    <>
      <Head title="Maps" />

      <div className="p-6">
        {/* Header */}
        <div className="flex items-center justify-between mb-6">
          <div>
            <h1 className="text-2xl font-bold text-white">Maps</h1>
            <p className="text-gray-400 mt-1">
              Create and manage your historical map projects
            </p>
          </div>
          <button
            onClick={handleCreateMap}
            className="flex items-center gap-2 px-4 py-2 bg-indigo-600 text-white rounded-lg hover:bg-indigo-500 transition-colors"
          >
            <PlusIcon className="h-5 w-5" />
            New Map
          </button>
        </div>

        {/* Search and filters */}
        <div className="flex gap-4 mb-6">
          <div className="flex-1 relative">
            <MagnifyingGlassIcon className="absolute left-3 top-1/2 -translate-y-1/2 h-5 w-5 text-gray-400" />
            <input
              type="text"
              placeholder="Search maps..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="w-full pl-10 pr-4 py-2 bg-gray-800 border border-gray-700 rounded-lg text-white placeholder-gray-400 focus:outline-none focus:ring-2 focus:ring-indigo-500"
            />
          </div>
          <div className="flex items-center gap-2">
            <FunnelIcon className="h-5 w-5 text-gray-400" />
            <select
              value={statusFilter || ''}
              onChange={(e) => setStatusFilter(e.target.value || null)}
              className="px-3 py-2 bg-gray-800 border border-gray-700 rounded-lg text-white focus:outline-none focus:ring-2 focus:ring-indigo-500"
            >
              <option value="">All statuses</option>
              <option value="draft">Draft</option>
              <option value="published">Published</option>
              <option value="archived">Archived</option>
            </select>
          </div>
        </div>

        {/* Maps grid */}
        {filteredMaps.length > 0 ? (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {filteredMaps.map((map) => (
              <Link
                key={map.id}
                href={`/maps/${map.id}`}
                className="block bg-gray-800 rounded-lg overflow-hidden hover:ring-2 hover:ring-indigo-500 transition-all"
              >
                {/* Map preview */}
                <div className="aspect-video bg-gray-700 flex items-center justify-center relative">
                  <MapIcon className="h-12 w-12 text-gray-600" />
                  {/* Status badge */}
                  <div className="absolute top-2 right-2">
                    <span className={clsx(
                      'px-2 py-1 text-xs font-medium rounded',
                      map.status === 'published' && 'bg-green-900 text-green-300',
                      map.status === 'draft' && 'bg-yellow-900 text-yellow-300',
                      map.status === 'archived' && 'bg-gray-700 text-gray-400'
                    )}>
                      {map.status}
                    </span>
                  </div>
                </div>

                {/* Map info */}
                <div className="p-4">
                  <h3 className="font-medium text-white truncate">{map.name}</h3>
                  {map.description && (
                    <p className="text-sm text-gray-400 mt-1 line-clamp-2">
                      {map.description}
                    </p>
                  )}
                  <p className="text-xs text-gray-500 mt-2">
                    Updated {new Date(map.updated_at).toLocaleDateString()}
                  </p>
                </div>
              </Link>
            ))}
          </div>
        ) : (
          <div className="text-center py-12">
            <MapIcon className="h-16 w-16 mx-auto text-gray-600 mb-4" />
            <h3 className="text-lg font-medium text-white mb-2">
              {searchQuery || statusFilter ? 'No maps found' : 'No maps yet'}
            </h3>
            <p className="text-gray-400 mb-4">
              {searchQuery || statusFilter
                ? 'Try adjusting your search or filters'
                : 'Create your first map to start visualizing historical geofences'}
            </p>
            {!searchQuery && !statusFilter && (
              <button
                onClick={handleCreateMap}
                className="inline-flex items-center gap-2 px-4 py-2 bg-indigo-600 text-white rounded-lg hover:bg-indigo-500 transition-colors"
              >
                <PlusIcon className="h-5 w-5" />
                Create Map
              </button>
            )}
          </div>
        )}
      </div>
    </>
  )
}
