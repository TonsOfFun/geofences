# frozen_string_literal: true

class ApplicationController < ActionController::Base
  include Authentication
  include ActionPolicy::Controller

  # Only allow modern browsers
  allow_browser versions: :modern

  # Allow unauthenticated access to dashboard by default
  allow_unauthenticated_access only: []

  # Inertia shared data
  inertia_share do
    {
      auth: {
        user: current_user&.as_json(only: %i[id email_address name role])
      },
      flash: {
        success: flash[:success],
        error: flash[:error],
        notice: flash[:notice],
        alert: flash[:alert]
      }
    }
  end

  # Handle authorization failures
  rescue_from ActionPolicy::Unauthorized, with: :handle_unauthorized

  private

  def handle_unauthorized(exception)
    respond_to do |format|
      format.html { redirect_to root_path, alert: "You are not authorized to perform this action." }
      format.json { render json: { error: "Unauthorized" }, status: :forbidden }
    end
  end

  # Authorization context for ActionPolicy
  def implicit_authorization_target
    nil
  end

  authorize :user, through: :current_user
end
