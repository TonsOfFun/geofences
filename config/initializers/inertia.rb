# frozen_string_literal: true

InertiaRails.configure do |config|
  # Set the current version for asset cache busting
  config.version = ViteRuby.digest

  # Default root view
  config.default_render = true

  # SSR configuration (disabled for now)
  config.ssr_enabled = false

  # Deep merge shared data
  config.deep_merge_shared_data = true
end
