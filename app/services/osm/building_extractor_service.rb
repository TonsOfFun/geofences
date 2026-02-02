# frozen_string_literal: true

module Osm
  class BuildingExtractorService
    def initialize(overpass_service: OverpassQueryService.new)
      @overpass_service = overpass_service
      @factory = RGeo::Geographic.spherical_factory(srid: 4326)
    end

    # Extract buildings for a geofence
    def extract_for_geofence(geofence)
      return [] unless geofence.boundary

      # Get bounding box from geofence
      bbox = bounding_box(geofence)
      return [] unless bbox

      # Query OSM for buildings
      result = @overpass_service.buildings_in_bbox(**bbox)

      # Parse and create building records
      parse_osm_response(result, geofence)
    end

    # Extract specific building types
    def extract_by_type(geofence, building_type:)
      return [] unless geofence.boundary

      bbox = bounding_box(geofence)
      return [] unless bbox

      result = @overpass_service.buildings_by_type(type: building_type, **bbox)
      parse_osm_response(result, geofence)
    end

    # Extract historical buildings only
    def extract_historical(geofence)
      return [] unless geofence.boundary

      bbox = bounding_box(geofence)
      return [] unless bbox

      result = @overpass_service.historical_buildings(**bbox)
      parse_osm_response(result, geofence)
    end

    private

    def bounding_box(geofence)
      result = geofence.class.connection.select_one(<<~SQL)
        SELECT
          ST_YMin(boundary) as south,
          ST_XMin(boundary) as west,
          ST_YMax(boundary) as north,
          ST_XMax(boundary) as east
        FROM geofences WHERE id = #{geofence.id}
      SQL

      return nil if result["south"].nil?

      {
        south: result["south"].to_f,
        west: result["west"].to_f,
        north: result["north"].to_f,
        east: result["east"].to_f
      }
    end

    def parse_osm_response(response, geofence)
      return [] if response["error"] || response["elements"].blank?

      elements = response["elements"]
      nodes = extract_nodes(elements)
      buildings = []

      elements.select { |e| e["type"].in?(%w[way relation]) && e["tags"]&.key?("building") }.each do |element|
        building = create_building_from_element(element, nodes, geofence)
        buildings << building if building
      end

      buildings
    end

    def extract_nodes(elements)
      nodes = {}
      elements.select { |e| e["type"] == "node" }.each do |node|
        nodes[node["id"]] = { lat: node["lat"], lon: node["lon"] }
      end
      nodes
    end

    def create_building_from_element(element, nodes, geofence)
      # Get geometry
      coords = if element["type"] == "way"
        element["nodes"]&.map { |node_id| nodes[node_id] }&.compact
      elsif element["type"] == "relation"
        # For relations, use the outer ring of the first way
        outer_members = element["members"]&.select { |m| m["type"] == "way" && m["role"] == "outer" }
        return nil if outer_members.blank?

        # Note: In a full implementation, we'd need to look up the way's nodes
        # For now, skip relations
        return nil
      end

      return nil if coords.nil? || coords.length < 4

      # Build polygon
      points = coords.map { |c| @factory.point(c[:lon], c[:lat]) }
      points << points.first unless points.last == points.first

      begin
        ring = @factory.linear_ring(points)
        polygon = @factory.polygon(ring)
      rescue RGeo::Error::InvalidGeometry
        return nil
      end

      # Check if within geofence
      within_geofence = geofence.class.connection.select_value(<<~SQL)
        SELECT ST_Contains(
          (SELECT boundary FROM geofences WHERE id = #{geofence.id}),
          ST_GeomFromText('#{polygon.as_text}', 4326)
        )
      SQL

      return nil unless within_geofence

      tags = element["tags"] || {}

      Building.new(
        geofence: geofence,
        osm_id: element["id"].to_s,
        name: tags["name"],
        footprint: polygon,
        height: parse_height(tags["height"] || tags["building:height"]),
        levels: tags["building:levels"]&.to_i,
        roof_shape: tags["roof:shape"],
        roof_height: parse_height(tags["roof:height"]),
        building_type: tags["building"],
        architectural_style: tags["building:architecture"],
        year_built: parse_year(tags["start_date"]),
        source: "osm",
        osm_tags: tags
      )
    end

    def parse_height(value)
      return nil if value.nil?

      if value.to_s =~ /^([\d.]+)\s*(m|ft|feet)?$/i
        height = ::Regexp.last_match(1).to_f
        unit = ::Regexp.last_match(2)&.downcase

        case unit
        when "ft", "feet"
          height * 0.3048
        else
          height
        end
      else
        value.to_f
      end
    end

    def parse_year(value)
      return nil if value.nil?

      # Handle various date formats: "1200", "~1200", "C12", "12th century"
      case value.to_s
      when /^-?\d+$/
        value.to_i
      when /^~(\d+)$/
        ::Regexp.last_match(1).to_i
      when /^C(\d+)$/i
        (::Regexp.last_match(1).to_i - 1) * 100
      when /^(\d+)th century$/i
        (::Regexp.last_match(1).to_i - 1) * 100
      else
        nil
      end
    end
  end
end
