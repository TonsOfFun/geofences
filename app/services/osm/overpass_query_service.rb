# frozen_string_literal: true

module Osm
  class OverpassQueryService
    OVERPASS_API_URL = "https://overpass-api.de/api/interpreter"
    TIMEOUT = 30

    def initialize(cache: Rails.cache)
      @cache = cache
      @connection = build_connection
    end

    # Query buildings within a bounding box
    def buildings_in_bbox(south:, west:, north:, east:, timeout: TIMEOUT)
      query = <<~QUERY
        [out:json][timeout:#{timeout}];
        (
          way["building"](#{south},#{west},#{north},#{east});
          relation["building"](#{south},#{west},#{north},#{east});
        );
        out body;
        >;
        out skel qt;
      QUERY

      execute_query(query, cache_key: "osm:buildings:#{bbox_key(south, west, north, east)}")
    end

    # Query specific building types
    def buildings_by_type(type:, south:, west:, north:, east:)
      query = <<~QUERY
        [out:json][timeout:#{TIMEOUT}];
        (
          way["building"="#{type}"](#{south},#{west},#{north},#{east});
          relation["building"="#{type}"](#{south},#{west},#{north},#{east});
        );
        out body;
        >;
        out skel qt;
      QUERY

      execute_query(query, cache_key: "osm:buildings:#{type}:#{bbox_key(south, west, north, east)}")
    end

    # Query historical buildings
    def historical_buildings(south:, west:, north:, east:)
      query = <<~QUERY
        [out:json][timeout:#{TIMEOUT}];
        (
          way["historic"](#{south},#{west},#{north},#{east});
          way["building"]["start_date"](#{south},#{west},#{north},#{east});
          relation["historic"](#{south},#{west},#{north},#{east});
        );
        out body;
        >;
        out skel qt;
      QUERY

      execute_query(query, cache_key: "osm:historical:#{bbox_key(south, west, north, east)}")
    end

    # Query city/administrative boundaries
    def boundaries(name:, admin_level: nil)
      admin_filter = admin_level ? %Q(["admin_level"="#{admin_level}"]) : ""
      query = <<~QUERY
        [out:json][timeout:#{TIMEOUT}];
        (
          relation["name"="#{name}"]["boundary"="administrative"]#{admin_filter};
        );
        out body;
        >;
        out skel qt;
      QUERY

      execute_query(query, cache_key: "osm:boundary:#{name}:#{admin_level}")
    end

    # Generic query execution
    def execute_query(query, cache_key: nil, cache_expires_in: 1.hour)
      if cache_key && @cache
        @cache.fetch(cache_key, expires_in: cache_expires_in) do
          fetch_from_api(query)
        end
      else
        fetch_from_api(query)
      end
    end

    private

    def fetch_from_api(query)
      response = @connection.post do |req|
        req.body = { data: query }
        req.options.timeout = TIMEOUT
        req.options.open_timeout = 10
      end

      if response.success?
        JSON.parse(response.body)
      else
        Rails.logger.error("Overpass API error: #{response.status} - #{response.body}")
        { "elements" => [], "error" => "API request failed" }
      end
    rescue Faraday::Error => e
      Rails.logger.error("Overpass API connection error: #{e.message}")
      { "elements" => [], "error" => e.message }
    end

    def build_connection
      Faraday.new(url: OVERPASS_API_URL) do |faraday|
        faraday.request :url_encoded
        faraday.request :retry, max: 3, interval: 0.5, backoff_factor: 2
        faraday.response :raise_error
        faraday.adapter Faraday.default_adapter
      end
    end

    def bbox_key(south, west, north, east)
      "#{south.round(4)}_#{west.round(4)}_#{north.round(4)}_#{east.round(4)}"
    end
  end
end
