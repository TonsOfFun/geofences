# frozen_string_literal: true

class HistoricalPeriod < ApplicationRecord
  # Associations
  has_many :geofences, dependent: :nullify

  # Validations
  validates :name, presence: true
  validates :era_code, presence: true
  validate :end_year_after_start_year

  # Scopes
  scope :by_era, ->(era) { where(era_code: era) }
  scope :containing_year, ->(year) {
    where("start_year <= ? AND (end_year >= ? OR end_year IS NULL)", year, year)
  }
  scope :ordered, -> { order(start_year: :asc) }

  # Era codes for common historical periods
  ERA_CODES = {
    prehistoric: "prehistoric",
    ancient: "ancient",
    classical: "classical",
    medieval: "medieval",
    renaissance: "renaissance",
    early_modern: "early_modern",
    industrial: "industrial",
    modern: "modern",
    contemporary: "contemporary"
  }.freeze

  def time_span
    return "Unknown" if start_year.nil? && end_year.nil?
    return "#{format_year(start_year)} - Present" if end_year.nil?
    return "Until #{format_year(end_year)}" if start_year.nil?

    "#{format_year(start_year)} - #{format_year(end_year)}"
  end

  private

  def format_year(year)
    return nil if year.nil?

    year.negative? ? "#{year.abs} BCE" : "#{year} CE"
  end

  def end_year_after_start_year
    return if start_year.nil? || end_year.nil?

    if end_year < start_year
      errors.add(:end_year, "must be after start year")
    end
  end
end
