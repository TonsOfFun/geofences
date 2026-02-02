# frozen_string_literal: true

class Landmark < ApplicationRecord
  # Associations
  belongs_to :geofence
  belongs_to :user
  has_one :map, through: :geofence

  # Active Storage for STL files
  has_one_attached :stl_file

  # Validations
  validates :name, presence: true
  validates :scale, numericality: { greater_than: 0 }
  validates :altitude, numericality: { greater_than_or_equal_to: 0 }
  validate :validate_stl_file

  # Scopes
  scope :by_category, ->(cat) { where(category: cat) }
  scope :from_period, ->(year) { where(historical_year: year) }

  # Spatial scopes
  scope :within_bounds, ->(sw_lng, sw_lat, ne_lng, ne_lat) {
    where("ST_Within(position, ST_MakeEnvelope(?, ?, ?, ?, 4326))",
          sw_lng, sw_lat, ne_lng, ne_lat)
  }

  scope :near, ->(lng, lat, meters) {
    where("ST_DWithin(position::geography, ST_SetSRID(ST_MakePoint(?, ?), 4326)::geography, ?)",
          lng, lat, meters)
  }

  # Categories for landmarks
  CATEGORIES = %w[
    monument statue bridge tower gate wall
    fountain sculpture obelisk column arch
    memorial temple church mosque castle ruin
  ].freeze

  # Set position from coordinates
  def set_position(longitude, latitude)
    factory = RGeo::Geographic.spherical_factory(srid: 4326)
    self.position = factory.point(longitude, latitude)
  end

  # Get position as array [lng, lat]
  def position_array
    return nil unless position

    [position.x, position.y]
  end

  # Rotation as euler angles array [x, y, z]
  def rotation_euler
    [rotation_x, rotation_y, rotation_z]
  end

  # Set rotation from euler angles
  def set_rotation(x, y, z)
    self.rotation_x = x
    self.rotation_y = y
    self.rotation_z = z
  end

  # Transform matrix for Three.js
  def transform_matrix
    {
      position: position_array&.push(altitude),
      rotation: rotation_euler,
      scale: [scale, scale, scale]
    }
  end

  # Convert to GeoJSON Feature
  def to_geojson_feature
    return nil unless position

    {
      type: "Feature",
      id: id,
      geometry: RGeo::GeoJSON.encode(position),
      properties: {
        id: id,
        name: name,
        description: description,
        category: category,
        historical_year: historical_year,
        altitude: altitude,
        rotation: rotation_euler,
        scale: scale,
        stl_url: stl_file.attached? ? stl_file_url : nil,
        metadata: metadata
      }
    }
  end

  # URL for the attached STL file
  def stl_file_url
    return nil unless stl_file.attached?

    Rails.application.routes.url_helpers.rails_blob_url(stl_file, only_path: true)
  end

  private

  def validate_stl_file
    return unless stl_file.attached?

    # Validate content type
    unless stl_file.content_type.in?(%w[model/stl application/sla application/octet-stream])
      errors.add(:stl_file, "must be an STL file")
    end

    # Validate file size (max 50MB)
    if stl_file.byte_size > 50.megabytes
      errors.add(:stl_file, "must be less than 50MB")
    end
  end
end
