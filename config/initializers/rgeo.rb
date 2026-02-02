# frozen_string_literal: true

# RGeo configuration for PostGIS integration
# Uses geographic factory for lat/lng coordinates (SRID 4326)

RGeo::ActiveRecord::SpatialFactoryStore.instance.tap do |config|
  # Default factory for geographic data (WGS 84)
  config.default = RGeo::Geographic.spherical_factory(srid: 4326)

  # Register factory for all geographic columns
  config.register(
    RGeo::Geographic.spherical_factory(srid: 4326),
    geo_type: "point",
    srid: 4326
  )

  config.register(
    RGeo::Geographic.spherical_factory(srid: 4326),
    geo_type: "polygon",
    srid: 4326
  )

  config.register(
    RGeo::Geographic.spherical_factory(srid: 4326),
    geo_type: "multi_polygon",
    srid: 4326
  )
end
