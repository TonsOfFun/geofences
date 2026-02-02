# frozen_string_literal: true

class Tile < ApplicationRecord
  # Associations
  belongs_to :geofence
  has_one :map, through: :geofence

  # Validations
  validates :status, inclusion: { in: %w[pending processing complete failed] }
  validates :grid_x, :grid_y, :zoom_level, numericality: { only_integer: true }, allow_nil: true

  # Scopes
  scope :pending, -> { where(status: "pending") }
  scope :processing, -> { where(status: "processing") }
  scope :complete, -> { where(status: "complete") }
  scope :failed, -> { where(status: "failed") }
  scope :at_zoom, ->(level) { where(zoom_level: level) }

  # Spatial scopes
  scope :within_bounds, ->(sw_lng, sw_lat, ne_lng, ne_lat) {
    where("ST_Intersects(boundary, ST_MakeEnvelope(?, ?, ?, ?, 4326))",
          sw_lng, sw_lat, ne_lng, ne_lat)
  }

  # Status transitions
  def mark_processing!
    update!(status: "processing")
  end

  def mark_complete!(tile_data = {})
    update!(status: "complete", data: tile_data)
  end

  def mark_failed!(error_message = nil)
    update!(status: "failed", data: data.merge(error: error_message))
  end

  # Get tile coordinates
  def tile_coords
    [grid_x, grid_y, zoom_level]
  end

  # Get tile identifier
  def tile_id
    "#{zoom_level}/#{grid_x}/#{grid_y}"
  end

  # Convert to GeoJSON Feature
  def to_geojson_feature
    return nil unless boundary

    {
      type: "Feature",
      id: id,
      geometry: RGeo::GeoJSON.encode(boundary),
      properties: {
        id: id,
        tile_id: tile_id,
        grid_x: grid_x,
        grid_y: grid_y,
        zoom_level: zoom_level,
        status: status
      }
    }
  end

  # Split a geofence into tiles
  def self.split_geofence(geofence, zoom_level: 16, tile_size_degrees: nil)
    return [] unless geofence.boundary

    # Calculate tile size based on zoom level if not provided
    tile_size = tile_size_degrees || (360.0 / (2 ** zoom_level))

    # Get bounding box of the geofence
    bbox = connection.select_one(<<~SQL)
      SELECT
        ST_XMin(boundary) as min_lng,
        ST_YMin(boundary) as min_lat,
        ST_XMax(boundary) as max_lng,
        ST_YMax(boundary) as max_lat
      FROM geofences WHERE id = #{geofence.id}
    SQL

    return [] if bbox["min_lng"].nil?

    factory = RGeo::Geographic.spherical_factory(srid: 4326)
    tiles = []

    # Calculate grid dimensions
    min_x = (bbox["min_lng"] / tile_size).floor
    max_x = (bbox["max_lng"] / tile_size).ceil
    min_y = (bbox["min_lat"] / tile_size).floor
    max_y = (bbox["max_lat"] / tile_size).ceil

    (min_x..max_x).each do |x|
      (min_y..max_y).each do |y|
        # Create tile boundary
        sw = factory.point(x * tile_size, y * tile_size)
        se = factory.point((x + 1) * tile_size, y * tile_size)
        ne = factory.point((x + 1) * tile_size, (y + 1) * tile_size)
        nw = factory.point(x * tile_size, (y + 1) * tile_size)

        ring = factory.linear_ring([sw, se, ne, nw, sw])
        tile_boundary = factory.polygon(ring)

        # Check if tile intersects with geofence
        intersects = connection.select_value(<<~SQL)
          SELECT ST_Intersects(
            ST_GeomFromText('#{geofence.boundary.as_text}', 4326),
            ST_GeomFromText('#{tile_boundary.as_text}', 4326)
          )
        SQL

        next unless intersects

        tiles << create!(
          geofence: geofence,
          boundary: tile_boundary,
          grid_x: x,
          grid_y: y,
          zoom_level: zoom_level,
          status: "pending"
        )
      end
    end

    tiles
  end
end
