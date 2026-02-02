# frozen_string_literal: true

class Map < ApplicationRecord
  # Associations
  belongs_to :user
  has_many :geofences, dependent: :destroy
  has_many :buildings, through: :geofences
  has_many :landmarks, through: :geofences

  # Validations
  validates :name, presence: true
  validates :status, presence: true, inclusion: { in: %w[draft published archived] }
  validates :base_layer, inclusion: { in: %w[osm satellite custom] }
  validates :default_zoom, numericality: { in: 1..22 }

  # Scopes
  scope :published, -> { where(status: "published") }
  scope :drafts, -> { where(status: "draft") }
  scope :by_user, ->(user) { where(user: user) }
  scope :recent, -> { order(updated_at: :desc) }

  # Spatial scopes
  scope :near, ->(point, distance_meters) {
    where("ST_DWithin(center::geography, ST_SetSRID(ST_MakePoint(?, ?), 4326)::geography, ?)",
          point.x, point.y, distance_meters)
  }

  scope :within_bounds, ->(sw_lng, sw_lat, ne_lng, ne_lat) {
    where("ST_Within(center, ST_MakeEnvelope(?, ?, ?, ?, 4326))",
          sw_lng, sw_lat, ne_lng, ne_lat)
  }

  def published?
    status == "published"
  end

  def draft?
    status == "draft"
  end

  # Convert center to GeoJSON
  def center_geojson
    return nil unless center

    RGeo::GeoJSON.encode(center)
  end

  # Set center from coordinates
  def set_center(longitude, latitude)
    factory = RGeo::Geographic.spherical_factory(srid: 4326)
    self.center = factory.point(longitude, latitude)
  end

  # Calculate bounding box of all geofences
  def bounding_box
    return nil if geofences.empty?

    result = Geofence.connection.select_one(<<~SQL)
      SELECT
        ST_XMin(ST_Extent(boundary)) as min_lng,
        ST_YMin(ST_Extent(boundary)) as min_lat,
        ST_XMax(ST_Extent(boundary)) as max_lng,
        ST_YMax(ST_Extent(boundary)) as max_lat
      FROM geofences
      WHERE map_id = #{id}
    SQL

    return nil if result["min_lng"].nil?

    {
      sw: [result["min_lng"], result["min_lat"]],
      ne: [result["max_lng"], result["max_lat"]]
    }
  end

  # Export all geofences as GeoJSON FeatureCollection
  def to_geojson
    features = geofences.map(&:to_geojson_feature)
    {
      type: "FeatureCollection",
      features: features
    }
  end
end
