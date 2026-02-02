# This file is auto-generated from the current state of the database. Instead
# of editing this file, please use the migrations feature of Active Record to
# incrementally modify your database, and then regenerate this schema definition.
#
# This file is the source Rails uses to define your schema when running `bin/rails
# db:schema:load`. When creating a new database, `bin/rails db:schema:load` tends to
# be faster and is potentially less error prone than running all of your
# migrations from scratch. Old migrations may fail to apply correctly if those
# migrations use external dependencies or application code.
#
# It's strongly recommended that you check this file into your version control system.

ActiveRecord::Schema[8.0].define(version: 2025_01_31_000009) do
  create_schema "topology"

  # These are extensions that must be enabled in order to support this database
  enable_extension "pg_catalog.plpgsql"
  enable_extension "postgis"
  enable_extension "topology.postgis_topology"

  create_table "buildings", force: :cascade do |t|
    t.bigint "geofence_id", null: false
    t.string "osm_id"
    t.string "name"
    t.geography "footprint", limit: {:srid=>4326, :type=>"st_polygon", :geographic=>true}
    t.geography "centroid", limit: {:srid=>4326, :type=>"st_point", :geographic=>true}
    t.float "height"
    t.float "min_height", default: 0.0
    t.integer "levels"
    t.string "roof_shape"
    t.float "roof_height"
    t.string "roof_material"
    t.string "building_type"
    t.string "architectural_style"
    t.integer "year_built"
    t.string "color"
    t.string "material"
    t.jsonb "three_js_config", default: {}
    t.string "source", default: "osm"
    t.jsonb "osm_tags", default: {}
    t.datetime "created_at", null: false
    t.datetime "updated_at", null: false
    t.index ["building_type"], name: "index_buildings_on_building_type"
    t.index ["centroid"], name: "index_buildings_on_centroid", using: :gist
    t.index ["footprint"], name: "index_buildings_on_footprint", using: :gist
    t.index ["geofence_id"], name: "index_buildings_on_geofence_id"
    t.index ["osm_id"], name: "index_buildings_on_osm_id"
  end

  create_table "geofences", force: :cascade do |t|
    t.bigint "map_id", null: false
    t.bigint "historical_period_id"
    t.string "name", null: false
    t.text "description"
    t.geography "boundary", limit: {:srid=>4326, :type=>"st_polygon", :geographic=>true}
    t.geography "boundaries", limit: {:srid=>4326, :type=>"multi_polygon", :geographic=>true}
    t.integer "start_year"
    t.integer "end_year"
    t.date "specific_date"
    t.string "source", default: "manual"
    t.string "source_url"
    t.float "confidence_score"
    t.boolean "curated", default: false
    t.jsonb "properties", default: {}
    t.jsonb "style", default: {}
    t.datetime "created_at", null: false
    t.datetime "updated_at", null: false
    t.index ["boundaries"], name: "index_geofences_on_boundaries", using: :gist
    t.index ["boundary"], name: "index_geofences_on_boundary", using: :gist
    t.index ["curated"], name: "index_geofences_on_curated"
    t.index ["historical_period_id"], name: "index_geofences_on_historical_period_id"
    t.index ["map_id"], name: "index_geofences_on_map_id"
    t.index ["source"], name: "index_geofences_on_source"
    t.index ["start_year", "end_year"], name: "index_geofences_on_start_year_and_end_year"
  end

  create_table "historical_periods", force: :cascade do |t|
    t.string "name", null: false
    t.string "era_code", null: false
    t.integer "start_year"
    t.integer "end_year"
    t.text "description"
    t.jsonb "metadata", default: {}
    t.datetime "created_at", null: false
    t.datetime "updated_at", null: false
    t.index ["era_code"], name: "index_historical_periods_on_era_code"
    t.index ["start_year", "end_year"], name: "index_historical_periods_on_start_year_and_end_year"
  end

  create_table "landmarks", force: :cascade do |t|
    t.bigint "geofence_id", null: false
    t.bigint "user_id", null: false
    t.string "name", null: false
    t.text "description"
    t.geography "position", limit: {:srid=>4326, :type=>"st_point", :geographic=>true}
    t.float "altitude", default: 0.0
    t.float "rotation_x", default: 0.0
    t.float "rotation_y", default: 0.0
    t.float "rotation_z", default: 0.0
    t.float "scale", default: 1.0
    t.string "category"
    t.integer "historical_year"
    t.jsonb "metadata", default: {}
    t.datetime "created_at", null: false
    t.datetime "updated_at", null: false
    t.index ["category"], name: "index_landmarks_on_category"
    t.index ["geofence_id"], name: "index_landmarks_on_geofence_id"
    t.index ["position"], name: "index_landmarks_on_position", using: :gist
    t.index ["user_id"], name: "index_landmarks_on_user_id"
  end

  create_table "maps", force: :cascade do |t|
    t.bigint "user_id", null: false
    t.string "name", null: false
    t.text "description"
    t.geography "center", limit: {:srid=>4326, :type=>"st_point", :geographic=>true}
    t.integer "default_zoom", default: 12
    t.string "base_layer", default: "osm"
    t.string "status", default: "draft"
    t.jsonb "settings", default: {}
    t.jsonb "viewport", default: {}
    t.datetime "created_at", null: false
    t.datetime "updated_at", null: false
    t.index ["center"], name: "index_maps_on_center", using: :gist
    t.index ["status"], name: "index_maps_on_status"
    t.index ["user_id"], name: "index_maps_on_user_id"
  end

  create_table "sessions", force: :cascade do |t|
    t.bigint "user_id", null: false
    t.string "ip_address"
    t.string "user_agent"
    t.string "token", null: false
    t.datetime "created_at", null: false
    t.datetime "updated_at", null: false
    t.index ["token"], name: "index_sessions_on_token", unique: true
    t.index ["user_id"], name: "index_sessions_on_user_id"
  end

  create_table "tiles", force: :cascade do |t|
    t.bigint "geofence_id", null: false
    t.geography "boundary", limit: {:srid=>4326, :type=>"st_polygon", :geographic=>true}
    t.integer "grid_x"
    t.integer "grid_y"
    t.integer "zoom_level"
    t.string "status", default: "pending"
    t.jsonb "data", default: {}
    t.datetime "created_at", null: false
    t.datetime "updated_at", null: false
    t.index ["boundary"], name: "index_tiles_on_boundary", using: :gist
    t.index ["geofence_id"], name: "index_tiles_on_geofence_id"
    t.index ["grid_x", "grid_y", "zoom_level"], name: "index_tiles_on_grid_x_and_grid_y_and_zoom_level"
  end

  create_table "users", force: :cascade do |t|
    t.string "email_address", null: false
    t.string "password_digest", null: false
    t.string "name"
    t.string "role", default: "user", null: false
    t.datetime "created_at", null: false
    t.datetime "updated_at", null: false
    t.index ["email_address"], name: "index_users_on_email_address", unique: true
  end

  add_foreign_key "buildings", "geofences"
  add_foreign_key "geofences", "historical_periods"
  add_foreign_key "geofences", "maps"
  add_foreign_key "landmarks", "geofences"
  add_foreign_key "landmarks", "users"
  add_foreign_key "maps", "users"
  add_foreign_key "sessions", "users"
  add_foreign_key "tiles", "geofences"
end
