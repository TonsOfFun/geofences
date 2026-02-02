# frozen_string_literal: true

class CreateGeofences < ActiveRecord::Migration[8.0]
  def change
    create_table :geofences do |t|
      t.references :map, null: false, foreign_key: true
      t.references :historical_period, foreign_key: true
      t.string :name, null: false
      t.text :description

      # PostGIS geometry columns
      t.st_polygon :boundary, geographic: true, srid: 4326
      t.multi_polygon :boundaries, geographic: true, srid: 4326

      # Temporal attributes
      t.integer :start_year
      t.integer :end_year
      t.date :specific_date

      # Metadata
      t.string :source, default: "manual"
      t.string :source_url
      t.float :confidence_score
      t.boolean :curated, default: false
      t.jsonb :properties, default: {}
      t.jsonb :style, default: {}

      t.timestamps
    end

    add_index :geofences, :boundary, using: :gist
    add_index :geofences, :boundaries, using: :gist
    add_index :geofences, %i[start_year end_year]
    add_index :geofences, :source
    add_index :geofences, :curated
  end
end
