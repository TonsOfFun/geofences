# frozen_string_literal: true

class DashboardController < ApplicationController
  allow_unauthenticated_access

  def show
    maps = if current_user
      current_user.maps.recent.limit(6)
    else
      Map.published.recent.limit(6)
    end

    stats = {
      total_maps: current_user&.maps&.count || 0,
      total_geofences: current_user ? Geofence.joins(:map).where(maps: { user: current_user }).count : 0,
      total_buildings: current_user ? Building.joins(geofence: :map).where(maps: { user: current_user }).count : 0
    }

    render inertia: "Dashboard", props: {
      maps: maps.as_json(only: %i[id name description status created_at updated_at]),
      stats: stats
    }
  end
end
