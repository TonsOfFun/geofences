# frozen_string_literal: true

class CreateBuildings < ActiveRecord::Migration[8.0]
  def change
    create_table :buildings do |t|
      t.references :geofence, null: false, foreign_key: true
      t.string :osm_id
      t.string :name

      # PostGIS footprint
      t.st_polygon :footprint, geographic: true, srid: 4326
      t.st_point :centroid, geographic: true, srid: 4326

      # 3D attributes
      t.float :height
      t.float :min_height, default: 0
      t.integer :levels
      t.string :roof_shape
      t.float :roof_height
      t.string :roof_material

      # Building type & style
      t.string :building_type
      t.string :architectural_style
      t.integer :year_built

      # Rendering
      t.string :color
      t.string :material
      t.jsonb :three_js_config, default: {}

      # Source tracking
      t.string :source, default: "osm"
      t.jsonb :osm_tags, default: {}

      t.timestamps
    end

    add_index :buildings, :footprint, using: :gist
    add_index :buildings, :centroid, using: :gist
    add_index :buildings, :osm_id
    add_index :buildings, :building_type
  end
end
