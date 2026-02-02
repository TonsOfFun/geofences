# frozen_string_literal: true

class GeofencePolicy < ApplicationPolicy
  # Inherit map visibility
  def index?
    map_policy.show?
  end

  def show?
    map_policy.show?
  end

  # Only editors of the map can create geofences
  def create?
    map_policy.update?
  end

  def update?
    map_policy.update?
  end

  def destroy?
    map_policy.update?
  end

  # Curate AI-generated boundaries
  def curate?
    editor? || admin?
  end

  # Split into tiles
  def split?
    update?
  end

  private

  def map_policy
    @map_policy ||= MapPolicy.new(record.map, user: user)
  end

  class Scope < ApplicationPolicy::Scope
    def resolve
      # Get accessible map IDs
      accessible_maps = MapPolicy::Scope.new(scope: Map.all, user: user).resolve
      scope.where(map_id: accessible_maps.select(:id))
    end
  end
end
