# frozen_string_literal: true

Rails.application.routes.draw do
  # Health check
  get "up" => "rails/health#show", as: :rails_health_check

  # Root
  root "dashboard#show"

  # Authentication
  resource :session, only: %i[new create destroy]
  # resources :passwords, param: :token

  # Main resources
  resources :maps do
    resources :geofences do
      resources :buildings
      resources :landmarks
      resources :tiles, only: %i[index create destroy]
    end
    member do
      post :export_geojson
      post :import_geojson
    end
  end

  resources :historical_periods

  # Search
  get "search", to: "search#index"
  get "timeline", to: "timeline#index"
  get "models", to: "models#index"
  get "settings", to: "settings#index"

  # API namespace for JSON endpoints
  namespace :api do
    namespace :v1 do
      resources :maps, only: %i[index show] do
        resources :geofences, only: %i[index show create update destroy] do
          collection do
            get :search
          end
        end
        resources :buildings, only: %i[index show create update destroy]
        resources :landmarks, only: %i[index show create update destroy]
      end

      # Search endpoints
      get "search", to: "search#index"
      get "geocode", to: "search#geocode"

      # Export endpoints
      namespace :exports do
        post "geojson", to: "geojson#create"
        post "stl", to: "stl#create"
      end

      # OSM data
      namespace :osm do
        get "buildings", to: "buildings#index"
        get "overpass", to: "overpass#query"
      end

      # AI agents
      namespace :agents do
        post "generate_boundary", to: "boundary_generation#create"
        post "generate_seeds", to: "seeds_generation#create"
      end
    end
  end
end
