# frozen_string_literal: true

class ApplicationPolicy < ActionPolicy::Base
  # Configure authorization context
  authorize :user, allow_nil: true

  # Default rules - deny everything by default
  def index?
    false
  end

  def show?
    false
  end

  def create?
    false
  end

  def update?
    false
  end

  def destroy?
    false
  end

  private

  def owner?
    record.respond_to?(:user) && record.user == user
  end

  def admin?
    user&.admin?
  end

  def editor?
    user&.editor?
  end

  def authenticated?
    user.present?
  end
end
