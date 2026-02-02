# frozen_string_literal: true

module Tiles
  class SplitterService
    def initialize(geofence)
      @geofence = geofence
      @factory = RGeo::Geographic.spherical_factory(srid: 4326)
    end

    # Split geofence into tiles based on grid
    #
    # @param zoom_level [Integer] Zoom level (higher = smaller tiles)
    # @param tile_size [Float] Optional custom tile size in degrees
    # @return [Array<Tile>] Created tiles
    def split(zoom_level: 16, tile_size: nil)
      return [] unless @geofence.boundary

      # Calculate tile size based on zoom level if not provided
      size = tile_size || calculate_tile_size(zoom_level)

      # Get bounding box
      bbox = bounding_box

      # Generate tiles
      tiles = []
      current_y = bbox[:south]

      while current_y < bbox[:north]
        current_x = bbox[:west]

        while current_x < bbox[:east]
          tile = create_tile_if_intersects(
            current_x, current_y,
            current_x + size, current_y + size,
            zoom_level
          )
          tiles << tile if tile

          current_x += size
        end

        current_y += size
      end

      # Save all tiles in a transaction
      Tile.transaction do
        tiles.each(&:save!)
      end

      tiles
    end

    # Split using Web Mercator tile scheme (TMS standard)
    def split_tms(zoom_level)
      return [] unless @geofence.boundary

      bbox = bounding_box
      tiles = []

      # Convert to tile coordinates
      min_tile_x, max_tile_y = coords_to_tile(bbox[:west], bbox[:south], zoom_level)
      max_tile_x, min_tile_y = coords_to_tile(bbox[:east], bbox[:north], zoom_level)

      (min_tile_x..max_tile_x).each do |tile_x|
        (min_tile_y..max_tile_y).each do |tile_y|
          # Convert tile back to coordinates
          west, south = tile_to_coords(tile_x, tile_y + 1, zoom_level)
          east, north = tile_to_coords(tile_x + 1, tile_y, zoom_level)

          tile = create_tile_if_intersects(
            west, south, east, north,
            zoom_level, tile_x, tile_y
          )
          tiles << tile if tile
        end
      end

      Tile.transaction do
        tiles.each(&:save!)
      end

      tiles
    end

    private

    def bounding_box
      result = @geofence.class.connection.select_one(<<~SQL)
        SELECT
          ST_YMin(boundary) as south,
          ST_XMin(boundary) as west,
          ST_YMax(boundary) as north,
          ST_XMax(boundary) as east
        FROM geofences WHERE id = #{@geofence.id}
      SQL

      {
        south: result["south"].to_f,
        west: result["west"].to_f,
        north: result["north"].to_f,
        east: result["east"].to_f
      }
    end

    def calculate_tile_size(zoom_level)
      # Approximate tile size in degrees for each zoom level
      360.0 / (2 ** zoom_level)
    end

    def create_tile_if_intersects(west, south, east, north, zoom_level, grid_x = nil, grid_y = nil)
      # Create tile boundary polygon
      sw = @factory.point(west, south)
      se = @factory.point(east, south)
      ne = @factory.point(east, north)
      nw = @factory.point(west, north)

      ring = @factory.linear_ring([sw, se, ne, nw, sw])
      tile_boundary = @factory.polygon(ring)

      # Check intersection with geofence
      intersects = @geofence.class.connection.select_value(<<~SQL)
        SELECT ST_Intersects(
          (SELECT boundary FROM geofences WHERE id = #{@geofence.id}),
          ST_GeomFromText('#{tile_boundary.as_text}', 4326)
        )
      SQL

      return nil unless intersects

      # Calculate grid coordinates if not provided
      grid_x ||= (west / calculate_tile_size(zoom_level)).floor
      grid_y ||= (south / calculate_tile_size(zoom_level)).floor

      Tile.new(
        geofence: @geofence,
        boundary: tile_boundary,
        grid_x: grid_x,
        grid_y: grid_y,
        zoom_level: zoom_level,
        status: "pending"
      )
    end

    # Convert lat/lng to TMS tile coordinates
    def coords_to_tile(lng, lat, zoom)
      n = 2 ** zoom
      x = ((lng + 180.0) / 360.0 * n).floor
      lat_rad = lat * Math::PI / 180.0
      y = ((1.0 - Math.log(Math.tan(lat_rad) + 1.0 / Math.cos(lat_rad)) / Math::PI) / 2.0 * n).floor
      [x, y]
    end

    # Convert TMS tile coordinates to lat/lng
    def tile_to_coords(x, y, zoom)
      n = 2 ** zoom
      lng = x.to_f / n * 360.0 - 180.0
      lat_rad = Math.atan(Math.sinh(Math::PI * (1 - 2 * y.to_f / n)))
      lat = lat_rad * 180.0 / Math::PI
      [lng, lat]
    end
  end
end
