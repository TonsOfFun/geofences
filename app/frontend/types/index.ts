import type { Feature, Polygon, MultiPolygon, Point, GeoJsonProperties } from 'geojson'

// User types
export interface User {
  id: number
  email_address: string
  name: string | null
  role: 'user' | 'editor' | 'admin'
  created_at: string
  updated_at: string
}

// Historical Period types
export interface HistoricalPeriod {
  id: number
  name: string
  era_code: string
  start_year: number | null
  end_year: number | null
  description: string | null
  metadata: Record<string, unknown>
}

// Map types
export interface Map {
  id: number
  user_id: number
  name: string
  description: string | null
  center: Point | null
  default_zoom: number
  base_layer: 'osm' | 'satellite' | 'custom'
  status: 'draft' | 'published' | 'archived'
  settings: MapSettings
  viewport: MapViewport
  created_at: string
  updated_at: string
}

export interface MapSettings {
  show_buildings?: boolean
  show_labels?: boolean
  enable_3d?: boolean
  terrain_enabled?: boolean
}

export interface MapViewport {
  bounds?: [number, number, number, number]
  bearing?: number
  pitch?: number
}

// Geofence types
export interface Geofence {
  id: number
  map_id: number
  historical_period_id: number | null
  name: string
  description: string | null
  boundary: Polygon | null
  boundaries: MultiPolygon | null
  start_year: number | null
  end_year: number | null
  specific_date: string | null
  source: 'manual' | 'ai_generated' | 'imported'
  source_url: string | null
  confidence_score: number | null
  curated: boolean
  properties: GeoJsonProperties
  style: GeofenceStyle
  created_at: string
  updated_at: string
}

export interface GeofenceStyle {
  fillColor?: string
  strokeColor?: string
  opacity?: number
  strokeWidth?: number
}

// Building types
export interface Building {
  id: number
  geofence_id: number
  osm_id: string | null
  name: string | null
  footprint: Polygon | null
  centroid: Point | null
  height: number | null
  min_height: number
  levels: number | null
  roof_shape: RoofShape
  roof_height: number | null
  roof_material: string | null
  building_type: string | null
  architectural_style: string | null
  year_built: number | null
  color: string | null
  material: string | null
  three_js_config: ThreeJsConfig
  source: 'osm' | 'manual' | 'generated'
  osm_tags: Record<string, string>
  created_at: string
  updated_at: string
}

export type RoofShape =
  | 'flat'
  | 'gabled'
  | 'hipped'
  | 'pyramidal'
  | 'dome'
  | 'mansard'
  | 'gambrel'
  | 'round'
  | 'onion'
  | null

export interface ThreeJsConfig {
  castShadow?: boolean
  receiveShadow?: boolean
  metalness?: number
  roughness?: number
  customMaterial?: string
}

// Landmark types
export interface Landmark {
  id: number
  geofence_id: number
  user_id: number
  name: string
  description: string | null
  position: Point | null
  altitude: number
  rotation_x: number
  rotation_y: number
  rotation_z: number
  scale: number
  category: string | null
  historical_year: number | null
  metadata: Record<string, unknown>
  stl_file_url: string | null
  created_at: string
  updated_at: string
}

// Tile types
export interface Tile {
  id: number
  geofence_id: number
  boundary: Polygon | null
  grid_x: number
  grid_y: number
  zoom_level: number
  status: 'pending' | 'processing' | 'complete'
  data: Record<string, unknown>
}

// Polygon shape presets
export type PolygonPreset =
  | 'triangle'
  | 'square'
  | 'pentagon'
  | 'hexagon'
  | 'heptagon'
  | 'octagon'
  | 'custom'

// Search types
export interface SearchParams {
  query?: string
  place?: string
  start_year?: number
  end_year?: number
  era?: string
  bounds?: [number, number, number, number]
}

export interface SearchResult {
  id: number
  type: 'geofence' | 'building' | 'landmark'
  name: string
  description: string | null
  location: Point
  time_period?: string
  relevance_score: number
}

// GeoJSON Feature types for the application
export type GeofenceFeature = Feature<Polygon | MultiPolygon, {
  id: number
  name: string
  source: string
  start_year?: number
  end_year?: number
  style: GeofenceStyle
}>

export type BuildingFeature = Feature<Polygon, {
  id: number
  name?: string
  height?: number
  roof_shape?: RoofShape
  building_type?: string
}>

// Inertia shared data
export interface SharedData {
  auth: {
    user: User | null
  }
  flash: {
    success?: string
    error?: string
    notice?: string
  }
}

// Page props type helper
export type PageProps<T = Record<string, unknown>> = T & SharedData
