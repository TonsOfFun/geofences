# frozen_string_literal: true

class MapPolicy < ApplicationPolicy
  # Anyone can view published maps
  def index?
    true
  end

  def show?
    record.published? || owner? || admin?
  end

  # Only authenticated users can create maps
  def create?
    authenticated?
  end

  # Only owner or admin can update
  def update?
    owner? || admin?
  end

  # Only owner or admin can destroy
  def destroy?
    owner? || admin?
  end

  # Export/import actions
  def export_geojson?
    show?
  end

  def import_geojson?
    update?
  end

  # Scope for listing maps
  class Scope < ApplicationPolicy::Scope
    def resolve
      if user&.admin?
        scope.all
      elsif user
        scope.where(user: user).or(scope.published)
      else
        scope.published
      end
    end
  end
end
