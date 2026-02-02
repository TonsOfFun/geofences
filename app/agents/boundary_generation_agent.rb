# frozen_string_literal: true

class BoundaryGenerationAgent < ApplicationAgent
  # Generate historical boundary polygons based on location and time period
  #
  # @param location [String] The location name (e.g., "Rome", "Constantinople")
  # @param year [Integer] The year to generate boundaries for
  # @param era [String] Optional era code for context
  # @param detail_level [Symbol] :low, :medium, :high
  #
  # @return [Hash] GeoJSON FeatureCollection with generated boundaries

  def generate(location:, year:, era: nil, detail_level: :medium)
    prompt = render(
      template: "boundary_generation_agent/generate",
      locals: {
        location: location,
        year: year,
        era: era,
        detail_level: detail_level
      }
    )

    response = chat(prompt, system: system_prompt)

    result = parse_json_response(response.content)

    if result && valid_geojson?(result)
      add_metadata(result, location: location, year: year)
    else
      error_response("Failed to generate valid boundary data")
    end
  end

  # Generate boundaries for a specific historical entity
  def generate_entity_boundary(entity_name:, entity_type:, year:)
    prompt = <<~PROMPT
      Generate a GeoJSON polygon for the #{entity_type} "#{entity_name}" as it existed in #{format_year(year)}.

      Requirements:
      - Return a valid GeoJSON Feature with a Polygon or MultiPolygon geometry
      - Include properties: name, type, year, description, sources
      - Use accurate historical boundaries based on available records
      - If exact boundaries are uncertain, provide your best approximation with a lower confidence score

      Return ONLY the JSON, no additional text.
    PROMPT

    response = chat(prompt, system: system_prompt)
    parse_json_response(response.content)
  end

  private

  def system_prompt
    <<~SYSTEM
      #{self.class.system_context}

      You are specifically tasked with generating historical boundary data as GeoJSON.
      Always return valid GeoJSON that can be directly used in mapping applications.

      For each boundary, include:
      - Accurate coordinates based on historical records
      - A confidence_score (0.0 to 1.0) indicating certainty
      - A sources array citing historical references
      - Relevant properties like name, type, and time period
    SYSTEM
  end

  def add_metadata(geojson, location:, year:)
    geojson["metadata"] = {
      generated_at: Time.current.iso8601,
      location: location,
      year: year,
      generator: "BoundaryGenerationAgent",
      model: "claude-sonnet-4-20250514"
    }
    geojson
  end

  def error_response(message)
    {
      type: "FeatureCollection",
      features: [],
      error: message,
      generated_at: Time.current.iso8601
    }
  end

  def format_year(year)
    year.negative? ? "#{year.abs} BCE" : "#{year} CE"
  end
end
