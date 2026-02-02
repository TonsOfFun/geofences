# frozen_string_literal: true

class Building < ApplicationRecord
  # Associations
  belongs_to :geofence
  has_one :map, through: :geofence

  # Validations
  validates :source, inclusion: { in: %w[osm manual generated] }
  validates :roof_shape, inclusion: { in: ROOF_SHAPES }, allow_nil: true
  validates :height, numericality: { greater_than: 0 }, allow_nil: true

  # Scopes
  scope :from_osm, -> { where(source: "osm") }
  scope :manual, -> { where(source: "manual") }
  scope :generated, -> { where(source: "generated") }

  scope :with_height, -> { where.not(height: nil) }
  scope :by_type, ->(type) { where(building_type: type) }

  # Spatial scopes
  scope :within_bounds, ->(sw_lng, sw_lat, ne_lng, ne_lat) {
    where("ST_Intersects(footprint, ST_MakeEnvelope(?, ?, ?, ?, 4326))",
          sw_lng, sw_lat, ne_lng, ne_lat)
  }

  scope :containing_point, ->(lng, lat) {
    where("ST_Contains(footprint, ST_SetSRID(ST_MakePoint(?, ?), 4326))", lng, lat)
  }

  # Roof shape options
  ROOF_SHAPES = %w[
    flat gabled hipped pyramidal dome mansard
    gambrel round onion skillion half-hipped
  ].freeze

  # Building type categories
  BUILDING_TYPES = %w[
    residential commercial industrial retail office
    religious civic military educational hospital
    hotel apartment house barn warehouse church
    castle palace temple mosque synagogue stadium
  ].freeze

  # Default Three.js configuration
  DEFAULT_THREE_CONFIG = {
    castShadow: true,
    receiveShadow: true,
    metalness: 0.1,
    roughness: 0.8
  }.freeze

  def three_config
    DEFAULT_THREE_CONFIG.merge(three_js_config.symbolize_keys)
  end

  # Estimate height if not provided
  def estimated_height
    return height if height.present?
    return levels * 3.0 if levels.present? # Assume 3m per floor

    10.0 # Default height
  end

  # Calculate footprint area in square meters
  def footprint_area
    return nil unless footprint

    connection.select_value(
      "SELECT ST_Area(ST_GeomFromText('#{footprint.as_text}', 4326)::geography)"
    ).to_f
  end

  # Get building centroid
  def calculate_centroid
    return nil unless footprint

    result = connection.select_one(<<~SQL)
      SELECT ST_X(ST_Centroid(footprint)) as lng, ST_Y(ST_Centroid(footprint)) as lat
      FROM buildings WHERE id = #{id}
    SQL

    return nil if result.nil?

    factory = RGeo::Geographic.spherical_factory(srid: 4326)
    factory.point(result["lng"], result["lat"])
  end

  # Update centroid from footprint
  def update_centroid!
    new_centroid = calculate_centroid
    update!(centroid: new_centroid) if new_centroid
  end

  # Convert to GeoJSON Feature for 3D rendering
  def to_geojson_feature
    return nil unless footprint

    {
      type: "Feature",
      id: id,
      geometry: RGeo::GeoJSON.encode(footprint),
      properties: {
        id: id,
        name: name,
        height: estimated_height,
        min_height: min_height,
        roof_shape: roof_shape || "flat",
        roof_height: roof_height,
        building_type: building_type,
        color: color || "#8B8B8B",
        material: material,
        three_config: three_config
      }
    }
  end

  # Create from OSM building data
  def self.from_osm_element(element, geofence:)
    return nil unless element["geometry"]

    factory = RGeo::Geographic.spherical_factory(srid: 4326)
    tags = element["tags"] || {}

    # Parse geometry
    coords = element["geometry"].map { |c| factory.point(c["lon"], c["lat"]) }
    coords << coords.first unless coords.last == coords.first
    ring = factory.linear_ring(coords)
    polygon = factory.polygon(ring)

    create(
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
      year_built: tags["start_date"]&.to_i,
      source: "osm",
      osm_tags: tags
    )
  end

  private

  def self.parse_height(value)
    return nil if value.nil?

    # Handle "10m", "10 m", "32.8 ft" formats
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
end
