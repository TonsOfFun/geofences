# frozen_string_literal: true

class MapsController < ApplicationController
  before_action :set_map, only: %i[show edit update destroy export_geojson import_geojson]

  def index
    @maps = authorized_scope(Map.all).recent

    render inertia: "maps/Index", props: {
      maps: @maps.as_json(
        only: %i[id name description status default_zoom created_at updated_at],
        methods: %i[center_geojson]
      )
    }
  end

  def show
    authorize! @map

    geofences = @map.geofences.includes(:historical_period)
    buildings = Building.where(geofence: geofences).limit(1000)

    render inertia: "maps/Show", props: {
      map: @map.as_json(
        only: %i[id name description status default_zoom settings viewport],
        methods: %i[center_geojson bounding_box]
      ),
      geofences: geofences.map { |g|
        g.as_json(
          only: %i[id name description start_year end_year source curated style properties],
          methods: %i[to_geojson_feature]
        )
      },
      buildings: buildings.map { |b|
        b.as_json(
          only: %i[id name height roof_shape building_type color],
          methods: %i[to_geojson_feature]
        )
      },
      historical_periods: HistoricalPeriod.ordered.as_json(only: %i[id name era_code start_year end_year])
    }
  end

  def new
    @map = Map.new

    render inertia: "maps/New"
  end

  def create
    @map = current_user.maps.build(map_params)

    if @map.save
      redirect_to @map, notice: "Map created successfully."
    else
      redirect_to new_map_path, inertia: { errors: @map.errors }
    end
  end

  def edit
    authorize! @map

    render inertia: "maps/Edit", props: {
      map: @map.as_json(only: %i[id name description status default_zoom settings])
    }
  end

  def update
    authorize! @map

    if @map.update(map_params)
      redirect_to @map, notice: "Map updated successfully."
    else
      redirect_to edit_map_path(@map), inertia: { errors: @map.errors }
    end
  end

  def destroy
    authorize! @map

    @map.destroy
    redirect_to maps_path, notice: "Map deleted successfully."
  end

  def export_geojson
    authorize! @map, to: :export_geojson?

    export = Geojson::ExportService.new(@map)
    geojson = export.export_all

    respond_to do |format|
      format.json { render json: geojson }
      format.html {
        send_data geojson.to_json,
          filename: "#{@map.name.parameterize}-#{Date.current}.geojson",
          type: "application/geo+json"
      }
    end
  end

  def import_geojson
    authorize! @map, to: :import_geojson?

    unless params[:file].present?
      return redirect_to @map, alert: "No file provided."
    end

    begin
      geojson = JSON.parse(params[:file].read)
      imported = import_geojson_features(geojson)
      redirect_to @map, notice: "Imported #{imported} features."
    rescue JSON::ParserError
      redirect_to @map, alert: "Invalid GeoJSON file."
    end
  end

  private

  def set_map
    @map = Map.find(params[:id])
  end

  def map_params
    params.require(:map).permit(
      :name, :description, :status, :default_zoom, :base_layer,
      settings: {}, viewport: {}
    )
  end

  def import_geojson_features(geojson)
    count = 0
    features = geojson["features"] || [geojson]

    features.each do |feature|
      next unless feature["geometry"]

      geofence = @map.geofences.build(
        name: feature.dig("properties", "name") || "Imported #{count + 1}",
        source: "imported",
        properties: feature["properties"] || {}
      )
      geofence.boundary_from_geojson(feature)

      if geofence.save
        count += 1
      end
    end

    count
  end
end
