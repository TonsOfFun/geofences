import { useRef, useCallback, useState, useEffect } from 'react'
import MapGL, {
  NavigationControl,
  ScaleControl,
  GeolocateControl,
  Source,
  Layer,
  MapRef,
  ViewStateChangeEvent
} from 'react-map-gl/maplibre'
import type { GeoJSON } from 'geojson'
import type { Geofence, Building, MapViewport } from '@/types'
import 'maplibre-gl/dist/maplibre-gl.css'

interface MapViewProps {
  center?: [number, number]
  zoom?: number
  geofences?: Geofence[]
  buildings?: Building[]
  selectedGeofenceId?: number | null
  selectedBuildingId?: number | null
  onGeofenceClick?: (geofence: Geofence) => void
  onBuildingClick?: (building: Building) => void
  onMapClick?: (lngLat: { lng: number; lat: number }) => void
  onViewportChange?: (viewport: MapViewport) => void
  children?: React.ReactNode
}

// Geofence layer styles
const geofenceFillLayer = {
  id: 'geofence-fill',
  type: 'fill' as const,
  paint: {
    'fill-color': ['get', 'fillColor'],
    'fill-opacity': ['get', 'opacity'],
  },
}

const geofenceLineLayer = {
  id: 'geofence-line',
  type: 'line' as const,
  paint: {
    'line-color': ['get', 'strokeColor'],
    'line-width': ['get', 'strokeWidth'],
  },
}

// Building layer styles
const buildingFillLayer = {
  id: 'building-fill',
  type: 'fill' as const,
  paint: {
    'fill-color': ['get', 'color'],
    'fill-opacity': 0.8,
  },
}

const buildingLineLayer = {
  id: 'building-line',
  type: 'line' as const,
  paint: {
    'line-color': '#1F2937',
    'line-width': 1,
  },
}

export default function MapView({
  center = [0, 20],
  zoom = 3,
  geofences = [],
  buildings = [],
  selectedGeofenceId,
  selectedBuildingId,
  onGeofenceClick,
  onBuildingClick,
  onMapClick,
  onViewportChange,
  children,
}: MapViewProps) {
  const mapRef = useRef<MapRef>(null)
  const [viewState, setViewState] = useState({
    longitude: center[0],
    latitude: center[1],
    zoom: zoom,
    bearing: 0,
    pitch: 0,
  })

  // Convert geofences to GeoJSON
  const geofenceGeoJSON: GeoJSON = {
    type: 'FeatureCollection',
    features: geofences
      .filter(g => g.boundary || g.boundaries)
      .map(g => ({
        type: 'Feature' as const,
        id: g.id,
        geometry: g.boundary || g.boundaries!,
        properties: {
          id: g.id,
          name: g.name,
          fillColor: g.style?.fillColor || '#4F46E5',
          strokeColor: g.style?.strokeColor || '#312E81',
          opacity: g.style?.opacity || 0.5,
          strokeWidth: g.style?.strokeWidth || 2,
          selected: g.id === selectedGeofenceId,
        },
      })),
  }

  // Convert buildings to GeoJSON
  const buildingGeoJSON: GeoJSON = {
    type: 'FeatureCollection',
    features: buildings
      .filter(b => b.footprint)
      .map(b => ({
        type: 'Feature' as const,
        id: b.id,
        geometry: b.footprint!,
        properties: {
          id: b.id,
          name: b.name,
          color: b.color || '#6B7280',
          height: b.height,
          selected: b.id === selectedBuildingId,
        },
      })),
  }

  const handleMove = useCallback((evt: ViewStateChangeEvent) => {
    setViewState(evt.viewState)
    onViewportChange?.({
      bounds: mapRef.current?.getBounds()?.toArray().flat() as [number, number, number, number],
      bearing: evt.viewState.bearing,
      pitch: evt.viewState.pitch,
    })
  }, [onViewportChange])

  const handleClick = useCallback((event: maplibregl.MapLayerMouseEvent) => {
    const features = event.features || []

    // Check for geofence click
    const geofenceFeature = features.find(f => f.layer?.id === 'geofence-fill')
    if (geofenceFeature && onGeofenceClick) {
      const geofence = geofences.find(g => g.id === geofenceFeature.properties?.id)
      if (geofence) {
        onGeofenceClick(geofence)
        return
      }
    }

    // Check for building click
    const buildingFeature = features.find(f => f.layer?.id === 'building-fill')
    if (buildingFeature && onBuildingClick) {
      const building = buildings.find(b => b.id === buildingFeature.properties?.id)
      if (building) {
        onBuildingClick(building)
        return
      }
    }

    // General map click
    onMapClick?.({ lng: event.lngLat.lng, lat: event.lngLat.lat })
  }, [geofences, buildings, onGeofenceClick, onBuildingClick, onMapClick])

  // Update center when prop changes
  useEffect(() => {
    if (center[0] !== viewState.longitude || center[1] !== viewState.latitude) {
      setViewState(prev => ({
        ...prev,
        longitude: center[0],
        latitude: center[1],
      }))
    }
  }, [center])

  return (
    <MapGL
      ref={mapRef}
      {...viewState}
      onMove={handleMove}
      onClick={handleClick}
      interactiveLayerIds={['geofence-fill', 'building-fill']}
      mapStyle="https://basemaps.cartocdn.com/gl/dark-matter-gl-style/style.json"
      style={{ width: '100%', height: '100%' }}
    >
      {/* Navigation controls */}
      <NavigationControl position="top-right" />
      <ScaleControl position="bottom-left" />
      <GeolocateControl position="top-right" />

      {/* Geofence layers */}
      {geofences.length > 0 && (
        <Source id="geofences" type="geojson" data={geofenceGeoJSON}>
          <Layer {...geofenceFillLayer} />
          <Layer {...geofenceLineLayer} />
        </Source>
      )}

      {/* Building layers */}
      {buildings.length > 0 && (
        <Source id="buildings" type="geojson" data={buildingGeoJSON}>
          <Layer {...buildingFillLayer} />
          <Layer {...buildingLineLayer} />
        </Source>
      )}

      {/* Additional children (3D overlay, drawing tools, etc.) */}
      {children}
    </MapGL>
  )
}
