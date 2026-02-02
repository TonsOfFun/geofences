# GeoFences

Historical map visualization and 3D model generation tool built with Rails 8, Inertia.js, and PostGIS.

## Features

- **2D/3D Map Visualization**: MapLibre GL JS for 2D maps, Three.js for 3D buildings
- **Historical Geofences**: Create temporal boundaries with timeline navigation
- **AI-Powered Generation**: ActiveAgent integration for boundary and building generation
- **OpenStreetMap Integration**: Import buildings and boundaries from OSM
- **STL Landmark Upload**: Drag-and-drop custom 3D models
- **Polygon Drawing**: Preset shapes and freehand drawing tools
- **Tile Splitting**: Split large areas into smaller tiles (experimental)

## Quick Start

### Prerequisites

- Docker and Docker Compose
- Ruby 3.3.0
- Node.js 20+
- Yarn

### Setup

```bash
# Clone and enter directory
cd geofences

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

### Default Login (Development)

- **Email**: admin@geofences.local
- **Password**: password123

## Tech Stack

| Layer | Technology |
|-------|------------|
| Backend | Rails 8 (main branch) |
| Database | PostgreSQL 18 + PostGIS |
| Frontend | React 18 + TypeScript |
| Router | Inertia.js |
| 2D Maps | MapLibre GL JS |
| 3D Rendering | Three.js / React Three Fiber |
| AI | ActiveAgent (Anthropic Claude) |
| Auth | Rails 8 Authentication + action_policy |
| Styling | Tailwind CSS |
| Jobs | Solid Queue |

## Project Structure

```
geofences/
├── app/
│   ├── agents/           # ActiveAgent AI agents
│   ├── controllers/      # Rails controllers
│   ├── frontend/         # React components & pages
│   │   ├── components/   # Reusable components
│   │   ├── pages/        # Inertia page components
│   │   └── lib/          # Utilities (OSM, Three.js)
│   ├── models/           # ActiveRecord models
│   ├── policies/         # ActionPolicy authorization
│   └── services/         # Business logic services
├── config/
├── db/migrate/           # PostGIS migrations
├── docker/               # Docker configuration
└── docs/                 # Documentation
```

## Configuration

### Environment Variables

```bash
# Database
POSTGRES_USER=geofences
POSTGRES_PASSWORD=development
POSTGRES_HOST=localhost

# Redis
REDIS_URL=redis://localhost:6379/0
```

### AI Credentials

Store Anthropic API key in Rails credentials:

```bash
bin/rails credentials:edit
```

```yaml
anthropic:
  api_key: your-api-key
```

## Documentation

- [Project Overview](docs/PROJECT.md)
- [Database Architecture](docs/architecture/DATABASE.md)

## Development

### Running Tests

```bash
bin/rails spec
```

### Code Style

```bash
bin/rubocop
yarn lint
```

### Type Checking

```bash
yarn typecheck
```

## License

[MIT License](LICENSE)
