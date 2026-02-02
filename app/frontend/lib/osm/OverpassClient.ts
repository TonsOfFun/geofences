import axios from 'axios'

const OVERPASS_API_URL = 'https://overpass-api.de/api/interpreter'

export interface OverpassElement {
  type: 'node' | 'way' | 'relation'
  id: number
  lat?: number
  lon?: number
  nodes?: number[]
  members?: { type: string; ref: number; role: string }[]
  tags?: Record<string, string>
  geometry?: { lat: number; lon: number }[]
}

export interface OverpassResponse {
  version: number
  generator: string
  elements: OverpassElement[]
}

export interface BoundingBox {
  south: number
  west: number
  north: number
  east: number
}

class OverpassClient {
  private cache: Map<string, { data: OverpassResponse; timestamp: number }> = new Map()
  private cacheExpiry = 5 * 60 * 1000 // 5 minutes

  async query(overpassQuery: string): Promise<OverpassResponse> {
    const cacheKey = this.hashQuery(overpassQuery)
    const cached = this.cache.get(cacheKey)

    if (cached && Date.now() - cached.timestamp < this.cacheExpiry) {
      return cached.data
    }

    try {
      const response = await axios.post<OverpassResponse>(
        OVERPASS_API_URL,
        `data=${encodeURIComponent(overpassQuery)}`,
        {
          headers: {
            'Content-Type': 'application/x-www-form-urlencoded',
          },
          timeout: 30000,
        }
      )

      this.cache.set(cacheKey, { data: response.data, timestamp: Date.now() })
      return response.data
    } catch (error) {
      console.error('Overpass API error:', error)
      throw error
    }
  }

  async getBuildingsInBbox(bbox: BoundingBox): Promise<OverpassResponse> {
    const query = `
      [out:json][timeout:30];
      (
        way["building"](${bbox.south},${bbox.west},${bbox.north},${bbox.east});
      );
      out body geom;
    `
    return this.query(query)
  }

  async getBuildingsByType(type: string, bbox: BoundingBox): Promise<OverpassResponse> {
    const query = `
      [out:json][timeout:30];
      (
        way["building"="${type}"](${bbox.south},${bbox.west},${bbox.north},${bbox.east});
      );
      out body geom;
    `
    return this.query(query)
  }

  async getHistoricalBuildings(bbox: BoundingBox): Promise<OverpassResponse> {
    const query = `
      [out:json][timeout:30];
      (
        way["historic"](${bbox.south},${bbox.west},${bbox.north},${bbox.east});
        way["building"]["start_date"](${bbox.south},${bbox.west},${bbox.north},${bbox.east});
      );
      out body geom;
    `
    return this.query(query)
  }

  async getAdministrativeBoundary(name: string, adminLevel?: number): Promise<OverpassResponse> {
    const adminFilter = adminLevel ? `["admin_level"="${adminLevel}"]` : ''
    const query = `
      [out:json][timeout:30];
      (
        relation["name"="${name}"]["boundary"="administrative"]${adminFilter};
      );
      out body geom;
    `
    return this.query(query)
  }

  // Convert Overpass elements to GeoJSON
  elementsToGeoJSON(elements: OverpassElement[]): GeoJSON.FeatureCollection {
    const features: GeoJSON.Feature[] = []

    for (const element of elements) {
      if (element.type === 'way' && element.geometry) {
        const coordinates = element.geometry.map(g => [g.lon, g.lat])

        // Close the polygon if needed
        if (
          coordinates.length > 0 &&
          (coordinates[0][0] !== coordinates[coordinates.length - 1][0] ||
            coordinates[0][1] !== coordinates[coordinates.length - 1][1])
        ) {
          coordinates.push(coordinates[0])
        }

        if (coordinates.length >= 4) {
          features.push({
            type: 'Feature',
            id: element.id,
            geometry: {
              type: 'Polygon',
              coordinates: [coordinates],
            },
            properties: {
              osm_id: element.id,
              ...element.tags,
            },
          })
        }
      } else if (element.type === 'node' && element.lat && element.lon) {
        features.push({
          type: 'Feature',
          id: element.id,
          geometry: {
            type: 'Point',
            coordinates: [element.lon, element.lat],
          },
          properties: {
            osm_id: element.id,
            ...element.tags,
          },
        })
      }
    }

    return {
      type: 'FeatureCollection',
      features,
    }
  }

  // Parse building height from OSM tags
  parseHeight(value: string | undefined): number | null {
    if (!value) return null

    const match = value.match(/^([\d.]+)\s*(m|ft|feet)?$/i)
    if (!match) return null

    let height = parseFloat(match[1])
    const unit = match[2]?.toLowerCase()

    if (unit === 'ft' || unit === 'feet') {
      height *= 0.3048
    }

    return height
  }

  // Extract 3D building properties from OSM tags
  extractBuildingProperties(tags: Record<string, string> = {}): {
    height: number | null
    minHeight: number
    levels: number | null
    roofShape: string | null
    roofHeight: number | null
    buildingType: string | null
    color: string | null
  } {
    return {
      height: this.parseHeight(tags.height || tags['building:height']),
      minHeight: this.parseHeight(tags.min_height || tags['building:min_height']) || 0,
      levels: tags['building:levels'] ? parseInt(tags['building:levels'], 10) : null,
      roofShape: tags['roof:shape'] || null,
      roofHeight: this.parseHeight(tags['roof:height']),
      buildingType: tags.building || null,
      color: tags['building:colour'] || tags['building:color'] || null,
    }
  }

  private hashQuery(query: string): string {
    // Simple hash for caching
    let hash = 0
    for (let i = 0; i < query.length; i++) {
      const char = query.charCodeAt(i)
      hash = (hash << 5) - hash + char
      hash = hash & hash
    }
    return hash.toString(36)
  }
}

export const overpassClient = new OverpassClient()
export default OverpassClient
