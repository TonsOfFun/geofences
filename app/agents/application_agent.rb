# frozen_string_literal: true

class ApplicationAgent < ActiveAgent::Base
  # Default configuration for all agents
  default provider: :anthropic

  # Common system context for all agents
  def self.system_context
    <<~CONTEXT
      You are an AI assistant specialized in historical geography and cartography.
      You have deep knowledge of:
      - Historical boundaries of countries, regions, cities, and territories
      - Historical building types, architectural styles, and construction methods
      - GeoJSON format and geospatial data structures
      - Time periods, eras, and their associated geographic changes

      When generating geographic data:
      - Use WGS84 (SRID 4326) coordinate system
      - Provide coordinates in [longitude, latitude] order (GeoJSON standard)
      - Include confidence scores for AI-generated data
      - Cite historical sources when possible
    CONTEXT
  end

  private

  # Parse JSON from AI response
  def parse_json_response(text)
    # Extract JSON from markdown code blocks if present
    json_match = text.match(/```(?:json)?\s*\n?([\s\S]*?)\n?```/)
    json_text = json_match ? json_match[1] : text

    JSON.parse(json_text)
  rescue JSON::ParserError => e
    Rails.logger.error("Failed to parse AI JSON response: #{e.message}")
    nil
  end

  # Validate GeoJSON structure
  def valid_geojson?(geojson)
    return false unless geojson.is_a?(Hash)

    case geojson["type"]
    when "Feature"
      geojson["geometry"].present? && geojson["properties"].is_a?(Hash)
    when "FeatureCollection"
      geojson["features"].is_a?(Array)
    when "Polygon", "MultiPolygon", "Point"
      geojson["coordinates"].is_a?(Array)
    else
      false
    end
  end
end
