# frozen_string_literal: true

class CreateTiles < ActiveRecord::Migration[8.0]
  def change
    create_table :tiles do |t|
      t.references :geofence, null: false, foreign_key: true
      t.st_polygon :boundary, geographic: true, srid: 4326
      t.integer :grid_x
      t.integer :grid_y
      t.integer :zoom_level
      t.string :status, default: "pending"
      t.jsonb :data, default: {}

      t.timestamps
    end

    add_index :tiles, :boundary, using: :gist
    add_index :tiles, %i[grid_x grid_y zoom_level]
  end
end
