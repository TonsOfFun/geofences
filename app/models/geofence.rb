# frozen_string_literal: true

class Geofence < ApplicationRecord
  # Associations
  belongs_to :map
  belongs_to :historical_period, optional: true
  has_many :buildings, dependent: :destroy
  has_many :landmarks, dependent: :destroy
  has_many :tiles, dependent: :destroy

  # Validations
  validates :name, presence: true
  validates :source, inclusion: { in: %w[manual ai_generated imported] }
  validate :has_boundary

  # Scopes
  scope :curated, -> { where(curated: true) }
  scope :ai_generated, -> { where(source: "ai_generated") }
  scope :manual, -> { where(source: "manual") }
  scope :imported, -> { where(source: "imported") }

  # Temporal scopes
  scope :at_year, ->(year) {
    where("(start_year IS NULL OR start_year <= ?) AND (end_year IS NULL OR end_year >= ?)", year, year)
  }

  scope :in_range, ->(start_yr, end_yr) {
    where("(start_year IS NULL OR start_year <= ?) AND (end_year IS NULL OR end_year >= ?)", end_yr, start_yr)
  }

  # Spatial scopes
  scope :containing_point, ->(lng, lat) {
    where("ST_Contains(boundary, ST_SetSRID(ST_MakePoint(?, ?), 4326))", lng, lat)
  }

  scope :intersecting, ->(geometry_wkt) {
    where("ST_Intersects(boundary, ST_GeomFromText(?, 4326))", geometry_wkt)
  }

  scope :within_distance, ->(lng, lat, meters) {
    where("ST_DWithin(boundary::geography, ST_SetSRID(ST_MakePoint(?, ?), 4326)::geography, ?)",
          lng, lat, meters)
  }

  scope :within_bounds, ->(sw_lng, sw_lat, ne_lng, ne_lat) {
    where("ST_Intersects(boundary, ST_MakeEnvelope(?, ?, ?, ?, 4326))",
          sw_lng, sw_lat, ne_lng, ne_lat)
  }

  # Source types
  SOURCES = %w[manual ai_generated imported].freeze

  # Style defaults
  DEFAULT_STYLE = {
    fillColor: "#4F46E5",
    strokeColor: "#312E81",
    opacity: 0.5,
    strokeWidth: 2
  }.freeze

  def style_with_defaults
    DEFAULT_STYLE.merge(style.symbolize_keys)
  end

  # Area calculation in square meters
  def area_sq_meters
    return nil unless boundary

    connection.select_value(
      "SELECT ST_Area(ST_GeomFromText('#{boundary.as_text}', 4326)::geography)"
    ).to_f
  end

  # Perimeter in meters
  def perimeter_meters
    return nil unless boundary

    connection.select_value(
      "SELECT ST_Perimeter(ST_GeomFromText('#{boundary.as_text}', 4326)::geography)"
    ).to_f
  end

  # Centroid of the boundary
  def centroid
    return nil unless boundary

    result = connection.select_one(<<~SQL)
      SELECT ST_X(ST_Centroid(boundary)) as lng, ST_Y(ST_Centroid(boundary)) as lat
      FROM geofences WHERE id = #{id}
    SQL

    return nil if result.nil?

    { lng: result["lng"], lat: result["lat"] }
  end

  # Convert to GeoJSON Feature
  def to_geojson_feature
    geometry = boundary || boundaries
    return nil unless geometry

    {
      type: "Feature",
      id: id,
      geometry: RGeo::GeoJSON.encode(geometry),
      properties: {
        id: id,
        name: name,
        description: description,
        source: source,
        start_year: start_year,
        end_year: end_year,
        curated: curated,
        confidence_score: confidence_score,
        style: style_with_defaults
      }.merge(properties || {})
    }
  end

  # Create boundary from GeoJSON
  def boundary_from_geojson(geojson)
    factory = RGeo::Geographic.spherical_factory(srid: 4326)
    feature = RGeo::GeoJSON.decode(geojson, geo_factory: factory)

    case feature
    when RGeo::Feature::Polygon
      self.boundary = feature
    when RGeo::Feature::MultiPolygon
      self.boundaries = feature
    when RGeo::GeoJSON::Feature
      geometry = feature.geometry
      if geometry.is_a?(RGeo::Feature::Polygon)
        self.boundary = geometry
      elsif geometry.is_a?(RGeo::Feature::MultiPolygon)
        self.boundaries = geometry
      end
    end
  end

  # Create a regular polygon with n sides centered at a point
  def self.create_regular_polygon(center_lng:, center_lat:, radius_meters:, sides:, name:, map:)
    factory = RGeo::Geographic.spherical_factory(srid: 4326)

    # Calculate points for regular polygon
    points = (0...sides).map do |i|
      angle = (2 * Math::PI * i / sides) - (Math::PI / 2) # Start from top
      # Approximate meter to degree conversion at the given latitude
      lat_offset = (radius_meters / 111_320.0) * Math.cos(angle)
      lng_offset = (radius_meters / (111_320.0 * Math.cos(center_lat * Math::PI / 180))) * Math.sin(angle)

      factory.point(center_lng + lng_offset, center_lat + lat_offset)
    end

    # Close the polygon
    points << points.first

    ring = factory.linear_ring(points)
    polygon = factory.polygon(ring)

    create(
      name: name,
      map: map,
      boundary: polygon,
      source: "manual"
    )
  end

  private

  def has_boundary
    if boundary.nil? && boundaries.nil?
      errors.add(:base, "Must have either boundary or boundaries")
    end
  end
end
