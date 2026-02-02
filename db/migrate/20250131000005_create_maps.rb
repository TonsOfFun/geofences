# frozen_string_literal: true

class CreateMaps < ActiveRecord::Migration[8.0]
  def change
    create_table :maps do |t|
      t.references :user, null: false, foreign_key: true
      t.string :name, null: false
      t.text :description
      t.st_point :center, geographic: true, srid: 4326
      t.integer :default_zoom, default: 12
      t.string :base_layer, default: "osm"
      t.string :status, default: "draft"
      t.jsonb :settings, default: {}
      t.jsonb :viewport, default: {}

      t.timestamps
    end

    add_index :maps, :status
    add_index :maps, :center, using: :gist
  end
end
