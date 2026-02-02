# Database Architecture

## Overview

GeoFences uses PostgreSQL with PostGIS extension for geospatial data storage and queries.

## Schema Diagram

```
┌─────────────────┐     ┌─────────────────┐
│     users       │     │    sessions     │
├─────────────────┤     ├─────────────────┤
│ id              │────<│ user_id         │
│ email_address   │     │ token           │
│ password_digest │     │ ip_address      │
│ name            │     │ user_agent      │
│ role            │     └─────────────────┘
└────────┬────────┘
         │
         │1
         │
         │*
┌────────┴────────┐     ┌─────────────────────┐
│      maps       │     │ historical_periods  │
├─────────────────┤     ├─────────────────────┤
│ id              │     │ id                  │
│ user_id         │     │ name                │
│ name            │     │ era_code            │
│ description     │     │ start_year          │
│ center (POINT)  │     │ end_year            │
│ default_zoom    │     │ description         │
│ status          │     └──────────┬──────────┘
│ settings (JSON) │                │
│ viewport (JSON) │                │
└────────┬────────┘                │
         │                         │
         │1                        │
         │                         │
         │*                        │
┌────────┴────────┐                │
│    geofences    │<───────────────┘
├─────────────────┤
│ id              │
│ map_id          │
│ historical_period_id
│ name            │
│ boundary (POLYGON)
│ boundaries (MULTIPOLYGON)
│ start_year      │
│ end_year        │
│ source          │
│ confidence_score│
│ curated         │
│ style (JSON)    │
│ properties (JSON)
└────────┬────────┘
         │
         │1
         │
    ┌────┴────┬─────────────┐
    │*        │*            │*
┌───┴────┐ ┌──┴───────┐ ┌───┴────┐
│buildings│ │landmarks │ │ tiles  │
├─────────┤ ├──────────┤ ├────────┤
│ id      │ │ id       │ │ id     │
│geofence_id│user_id   │ │geofence_id
│ osm_id  │ │ name     │ │boundary│
│footprint│ │ position │ │ grid_x │
│ height  │ │ altitude │ │ grid_y │
│ levels  │ │ rotation │ │zoom_level
│roof_shape││ scale    │ │ status │
│building_type│stl_file│ │ data   │
└─────────┘ └──────────┘ └────────┘
```

## PostGIS Geometry Columns

### SRID 4326 (WGS 84)
All geometry columns use SRID 4326 (WGS 84) for geographic coordinates.

| Table | Column | Type | Description |
|-------|--------|------|-------------|
| maps | center | st_point | Map center point |
| geofences | boundary | st_polygon | Single polygon boundary |
| geofences | boundaries | st_multi_polygon | Multi-polygon boundary |
| buildings | footprint | st_polygon | Building footprint |
| buildings | centroid | st_point | Building center |
| landmarks | position | st_point | Landmark location |
| tiles | boundary | st_polygon | Tile boundary |

## Spatial Indexes

All geometry columns have GiST indexes for efficient spatial queries:

```ruby
add_index :geofences, :boundary, using: :gist
add_index :buildings, :footprint, using: :gist
add_index :landmarks, :position, using: :gist
add_index :tiles, :boundary, using: :gist
```

## Spatial Queries

### Common Query Patterns

```ruby
# Find geofences containing a point
Geofence.containing_point(lng, lat)

# Find geofences within bounding box
Geofence.within_bounds(sw_lng, sw_lat, ne_lng, ne_lat)

# Find buildings near a point
Building.near(lng, lat, meters)

# Find intersecting geometries
Geofence.intersecting(geometry_wkt)
```

## JSON Columns

### geofences.style
```json
{
  "fillColor": "#4F46E5",
  "strokeColor": "#312E81",
  "opacity": 0.5,
  "strokeWidth": 2
}
```

### geofences.properties
Additional GeoJSON properties for the feature.

### buildings.three_js_config
```json
{
  "castShadow": true,
  "receiveShadow": true,
  "metalness": 0.1,
  "roughness": 0.8
}
```

### buildings.osm_tags
Original OpenStreetMap tags for imported buildings.

## Migrations

Migrations are located in `db/migrate/`:

1. `20250131000001_enable_postgis.rb` - Enable PostGIS extensions
2. `20250131000002_create_users.rb` - User authentication
3. `20250131000003_create_sessions.rb` - Session management
4. `20250131000004_create_historical_periods.rb` - Time periods
5. `20250131000005_create_maps.rb` - Map projects
6. `20250131000006_create_geofences.rb` - Geospatial boundaries
7. `20250131000007_create_buildings.rb` - 3D buildings
8. `20250131000008_create_landmarks.rb` - Custom STL landmarks
9. `20250131000009_create_tiles.rb` - Tile grid for large areas
