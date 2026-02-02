# frozen_string_literal: true

class BuildingPolicy < ApplicationPolicy
  # Inherit geofence visibility
  def index?
    geofence_policy.show?
  end

  def show?
    geofence_policy.show?
  end

  def create?
    geofence_policy.update?
  end

  def update?
    geofence_policy.update?
  end

  def destroy?
    geofence_policy.update?
  end

  private

  def geofence_policy
    @geofence_policy ||= GeofencePolicy.new(record.geofence, user: user)
  end

  class Scope < ApplicationPolicy::Scope
    def resolve
      accessible_geofences = GeofencePolicy::Scope.new(scope: Geofence.all, user: user).resolve
      scope.where(geofence_id: accessible_geofences.select(:id))
    end
  end
end
