# GeoFences Project Documentation

## Overview

GeoFences is a Rails 8 application for creating and visualizing historical maps with 2D/3D capabilities. It combines:

- **PostGIS** for geospatial data storage and queries
- **MapLibre GL JS** for 2D map rendering
- **Three.js** for 3D building visualization
- **ActiveAgent** for AI-powered boundary generation
- **Inertia.js + React** for a modern SPA experience

## Project Status

| Component | Status | Notes |
|-----------|--------|-------|
| Rails Setup | Complete | Rails main branch with Inertia.js |
| Database | Complete | PostGIS migrations ready |
| Authentication | Complete | Rails 8 auth + action_policy |
| Frontend | Complete | React + MapLibre + Three.js |
| ActiveAgent | Complete | Boundary and seeds generation |
| OSM Integration | Complete | Overpass API services |
| Docker | Complete | PostGIS + Redis compose |

## Tech Stack

### Backend
- Ruby 3.3.0
- Rails main branch (8.2.0.alpha)
- PostgreSQL 18 + PostGIS
- ActiveAgent (main branch)
- action_policy for authorization

### Frontend
- React 18
- TypeScript
- Inertia.js
- MapLibre GL JS
- Three.js / React Three Fiber
- Tailwind CSS

### Infrastructure
- Docker Compose (development)
- Solid Queue (background jobs)
- Solid Cache (caching)

## Getting Started

### Prerequisites
- Docker and Docker Compose
- Ruby 3.3.0
- Node.js 20+
- Yarn or npm

### Setup

```bash
# Start database services
docker compose -f docker/docker-compose.yml up -d postgres redis

# Install dependencies
bundle install
yarn install

# Setup database
bin/rails db:create db:migrate db:seed

# Start development server
bin/dev
```

### Default Credentials (Development)
- Email: `admin@geofences.local`
- Password: `password123`

## Architecture

See `/docs/architecture/` for detailed architecture documentation.

## API Reference

See `/docs/api/` for API endpoint documentation.

## Key Features

### 1. Historical Geofences
- Create and manage historical boundaries
- Timeline slider for temporal navigation
- AI-assisted boundary generation

### 2. 3D Building Visualization
- Import buildings from OpenStreetMap
- Customize height, roof shape, materials
- Three.js rendering with MapLibre overlay

### 3. Polygon Drawing Tools
- Preset shapes (triangle through octagon)
- Freehand polygon drawing
- Click-to-edit buildings

### 4. STL Landmark Upload
- Drag-and-drop STL file upload
- Position and scale 3D landmarks
- Active Storage integration

### 5. Tile Splitting (Experimental)
- Split large areas into smaller tiles
- TMS-compatible grid generation

## Environment Variables

```bash
# Database
POSTGRES_USER=geofences
POSTGRES_PASSWORD=development
POSTGRES_HOST=localhost
POSTGRES_PORT=5432

# Redis
REDIS_URL=redis://localhost:6379/0

# AI (stored in credentials)
# bin/rails credentials:edit
# anthropic:
#   api_key: your-api-key
```

## File Structure

```
geofences/
├── app/
│   ├── agents/          # ActiveAgent classes
│   ├── controllers/     # Rails + Inertia controllers
│   ├── frontend/        # React components
│   ├── models/          # ActiveRecord models
│   ├── policies/        # ActionPolicy policies
│   └── services/        # Business logic
├── config/
│   ├── active_agent.yml # AI provider config
│   └── database.yml     # PostGIS config
├── db/
│   └── migrate/         # PostGIS migrations
├── docker/
│   ├── docker-compose.yml
│   └── Dockerfile.dev
└── docs/                # Documentation
```

## License

[Your License Here]
