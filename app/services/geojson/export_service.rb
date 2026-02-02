# frozen_string_literal: true

module Geojson
  class ExportService
    def initialize(map)
      @map = map
    end

    # Export entire map as GeoJSON FeatureCollection
    def export_all
      features = []

      # Add geofences
      @map.geofences.find_each do |geofence|
        feature = geofence.to_geojson_feature
        features << feature if feature
      end

      # Add buildings
      Building.joins(:geofence).where(geofences: { map_id: @map.id }).find_each do |building|
        feature = building.to_geojson_feature
        features << feature if feature
      end

      # Add landmarks
      Landmark.joins(:geofence).where(geofences: { map_id: @map.id }).find_each do |landmark|
        feature = landmark.to_geojson_feature
        features << feature if feature
      end

      build_feature_collection(features)
    end

    # Export only geofences
    def export_geofences(year: nil)
      geofences = @map.geofences
      geofences = geofences.at_year(year) if year

      features = geofences.map(&:to_geojson_feature).compact
      build_feature_collection(features)
    end

    # Export only buildings
    def export_buildings(geofence_id: nil)
      buildings = Building.joins(:geofence).where(geofences: { map_id: @map.id })
      buildings = buildings.where(geofence_id: geofence_id) if geofence_id

      features = buildings.map(&:to_geojson_feature).compact
      build_feature_collection(features)
    end

    # Export specific geofence with all its contents
    def export_geofence(geofence)
      features = []

      # Add the geofence itself
      features << geofence.to_geojson_feature

      # Add its buildings
      geofence.buildings.each do |building|
        feature = building.to_geojson_feature
        features << feature if feature
      end

      # Add its landmarks
      geofence.landmarks.each do |landmark|
        feature = landmark.to_geojson_feature
        features << feature if feature
      end

      build_feature_collection(features)
    end

    private

    def build_feature_collection(features)
      {
        type: "FeatureCollection",
        features: features.compact,
        metadata: {
          map_id: @map.id,
          map_name: @map.name,
          exported_at: Time.current.iso8601,
          total_features: features.compact.size,
          crs: {
            type: "name",
            properties: {
              name: "urn:ogc:def:crs:OGC:1.3:CRS84"
            }
          }
        }
      }
    end
  end
end
