source "https://rubygems.org"

# Rails 8.0 stable
gem "rails", "~> 8.0.0"

# The modern asset pipeline for Rails
gem "propshaft"

# Database
gem "pg", "~> 1.5"
gem "activerecord-postgis-adapter", "~> 11.0"  # Rails 8+ PostGIS
gem "rgeo", "~> 3.0"
gem "rgeo-geojson", "~> 2.2"

# Web server
gem "puma", ">= 5.0"

# Frontend - Inertia.js with Vite
gem "inertia_rails", "~> 3.0"
gem "vite_rails", "~> 3.0"

# AI Integration
gem "activeagent", github: "activeagents/activeagent", branch: "main"
gem "anthropic", "~> 0.3"

# Authentication & Authorization
gem "bcrypt", "~> 3.1"
gem "action_policy", "~> 0.7"

# Background jobs and caching (Rails 8 defaults)
gem "solid_cache"
gem "solid_queue"
gem "solid_cable"

# HTTP client for OSM Overpass API
gem "faraday", "~> 2.14"
gem "faraday-retry"

# JSON building
gem "jbuilder"

# File processing
gem "image_processing", "~> 1.12"

# Windows timezone data
gem "tzinfo-data", platforms: %i[windows jruby]

# Boot time optimization
gem "bootsnap", require: false

# Deployment
gem "kamal", require: false
gem "thruster", require: false

group :development, :test do
  gem "debug", platforms: %i[mri windows], require: "debug/prelude"
  gem "brakeman", require: false
  gem "rubocop-rails-omakase", require: false
  gem "rspec-rails", "~> 7.0"
  gem "factory_bot_rails"
  gem "faker"
end

group :development do
  gem "web-console"
  gem "rack-mini-profiler"
end

group :test do
  gem "capybara"
  gem "selenium-webdriver"
  gem "shoulda-matchers"
  gem "database_cleaner-active_record"
end
