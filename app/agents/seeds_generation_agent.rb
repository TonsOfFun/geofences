# frozen_string_literal: true

class SeedsGenerationAgent < ApplicationAgent
  # Generate seed data for historical periods and geofences
  #
  # @param theme [String] The historical theme (e.g., "Ancient Rome", "Medieval Europe")
  # @param regions [Array<String>] List of regions to include
  # @param time_range [Range] Year range to cover
  #
  # @return [Hash] Structured seed data with GeoJSON links

  def generate(theme:, regions: [], time_range: nil)
    prompt = render(
      template: "seeds_generation_agent/generate",
      locals: {
        theme: theme,
        regions: regions,
        time_range: time_range
      }
    )

    response = chat(prompt, system: system_prompt)

    result = parse_json_response(response.content)
    result || error_response("Failed to generate seed data")
  end

  # Generate seeds for a specific historical era
  def generate_era_seeds(era_code:)
    era_config = era_configurations[era_code.to_sym]
    return error_response("Unknown era: #{era_code}") unless era_config

    generate(
      theme: era_config[:name],
      regions: era_config[:regions],
      time_range: era_config[:time_range]
    )
  end

  # Generate building type seeds for a period
  def generate_building_types(era:, region:)
    prompt = <<~PROMPT
      Generate a list of common building types for #{region} during the #{era} period.

      For each building type, provide:
      - name: Building type name
      - category: residential, commercial, religious, civic, military, etc.
      - typical_height: Average height in meters
      - typical_levels: Number of floors
      - roof_shapes: Common roof shapes used
      - materials: Common building materials
      - architectural_style: Predominant style
      - description: Brief description

      Return as a JSON array.
    PROMPT

    response = chat(prompt, system: system_prompt)
    parse_json_response(response.content) || []
  end

  private

  def system_prompt
    <<~SYSTEM
      #{self.class.system_context}

      You are specifically tasked with generating seed data for a historical mapping application.
      Generate structured data that can be used to populate a database with:
      - Historical periods and eras
      - Geographic regions and their boundaries
      - Links to external GeoJSON data sources when available
      - Building types and architectural styles for each period

      Prioritize accuracy and cite sources when possible.
      Return all data as valid JSON that can be parsed programmatically.
    SYSTEM
  end

  def era_configurations
    {
      ancient: {
        name: "Ancient World",
        regions: %w[Rome Greece Egypt Persia Mesopotamia],
        time_range: -3000..500
      },
      classical: {
        name: "Classical Antiquity",
        regions: ["Roman Empire", "Greek City-States", "Carthage", "Parthia"],
        time_range: -800..500
      },
      medieval: {
        name: "Medieval Period",
        regions: ["Byzantine Empire", "Holy Roman Empire", "Islamic Caliphates", "England", "France"],
        time_range: 500..1500
      },
      renaissance: {
        name: "Renaissance",
        regions: %w[Italy Florence Venice Rome France Spain],
        time_range: 1400..1600
      },
      early_modern: {
        name: "Early Modern Period",
        regions: ["Ottoman Empire", "Spanish Empire", "British Empire", "France", "Russia"],
        time_range: 1500..1800
      }
    }
  end

  def error_response(message)
    {
      error: message,
      historical_periods: [],
      geofences: [],
      generated_at: Time.current.iso8601
    }
  end
end
