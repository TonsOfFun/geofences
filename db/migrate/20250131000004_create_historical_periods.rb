# frozen_string_literal: true

class CreateHistoricalPeriods < ActiveRecord::Migration[8.0]
  def change
    create_table :historical_periods do |t|
      t.string :name, null: false
      t.string :era_code, null: false
      t.integer :start_year
      t.integer :end_year
      t.text :description
      t.jsonb :metadata, default: {}

      t.timestamps
    end

    add_index :historical_periods, :era_code
    add_index :historical_periods, %i[start_year end_year]
  end
end
