# frozen_string_literal: true

class CreateLandmarks < ActiveRecord::Migration[8.0]
  def change
    create_table :landmarks do |t|
      t.references :geofence, null: false, foreign_key: true
      t.references :user, null: false, foreign_key: true
      t.string :name, null: false
      t.text :description

      # Position
      t.st_point :position, geographic: true, srid: 4326
      t.float :altitude, default: 0
      t.float :rotation_x, default: 0
      t.float :rotation_y, default: 0
      t.float :rotation_z, default: 0
      t.float :scale, default: 1.0

      # Metadata
      t.string :category
      t.integer :historical_year
      t.jsonb :metadata, default: {}

      t.timestamps
    end

    add_index :landmarks, :position, using: :gist
    add_index :landmarks, :category
  end
end
