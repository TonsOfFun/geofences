# frozen_string_literal: true

class User < ApplicationRecord
  has_secure_password

  # Associations
  has_many :sessions, dependent: :destroy
  has_many :maps, dependent: :destroy
  has_many :landmarks, dependent: :destroy

  # Validations
  validates :email_address, presence: true, uniqueness: true,
    format: { with: URI::MailTo::EMAIL_REGEXP }
  validates :role, presence: true, inclusion: { in: %w[user editor admin] }

  # Normalizations
  normalizes :email_address, with: ->(email) { email.strip.downcase }

  # Scopes
  scope :admins, -> { where(role: "admin") }
  scope :editors, -> { where(role: %w[editor admin]) }

  def admin?
    role == "admin"
  end

  def editor?
    role.in?(%w[editor admin])
  end
end
