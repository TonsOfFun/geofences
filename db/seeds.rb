# frozen_string_literal: true

# Historical Periods
puts "Seeding historical periods..."

historical_periods = [
  {
    name: "Prehistoric Era",
    era_code: "prehistoric",
    start_year: -10000,
    end_year: -3000,
    description: "Before written history, early human civilizations"
  },
  {
    name: "Ancient Mesopotamia",
    era_code: "ancient",
    start_year: -3500,
    end_year: -539,
    description: "Sumerian, Akkadian, Babylonian, and Assyrian civilizations"
  },
  {
    name: "Ancient Egypt",
    era_code: "ancient",
    start_year: -3100,
    end_year: -30,
    description: "Pharaonic Egypt through the Ptolemaic period"
  },
  {
    name: "Classical Greece",
    era_code: "classical",
    start_year: -800,
    end_year: -146,
    description: "Greek city-states, Athenian democracy, Hellenistic period"
  },
  {
    name: "Roman Republic",
    era_code: "classical",
    start_year: -509,
    end_year: -27,
    description: "Roman Republic from founding to Augustus"
  },
  {
    name: "Roman Empire",
    era_code: "classical",
    start_year: -27,
    end_year: 476,
    description: "Roman Empire from Augustus to fall of Western Rome"
  },
  {
    name: "Byzantine Empire",
    era_code: "medieval",
    start_year: 330,
    end_year: 1453,
    description: "Eastern Roman/Byzantine Empire"
  },
  {
    name: "Early Medieval Europe",
    era_code: "medieval",
    start_year: 500,
    end_year: 1000,
    description: "Dark Ages, Carolingian Empire, Viking Age"
  },
  {
    name: "High Medieval Europe",
    era_code: "medieval",
    start_year: 1000,
    end_year: 1300,
    description: "Crusades, Gothic architecture, rise of universities"
  },
  {
    name: "Late Medieval Europe",
    era_code: "medieval",
    start_year: 1300,
    end_year: 1500,
    description: "Black Death, Hundred Years War, early Renaissance"
  },
  {
    name: "Italian Renaissance",
    era_code: "renaissance",
    start_year: 1400,
    end_year: 1600,
    description: "Cultural rebirth centered in Italian city-states"
  },
  {
    name: "Age of Exploration",
    era_code: "early_modern",
    start_year: 1450,
    end_year: 1600,
    description: "European exploration and colonization"
  },
  {
    name: "Early Modern Europe",
    era_code: "early_modern",
    start_year: 1500,
    end_year: 1800,
    description: "Reformation, Enlightenment, absolutist monarchies"
  },
  {
    name: "Industrial Revolution",
    era_code: "industrial",
    start_year: 1760,
    end_year: 1840,
    description: "Industrialization of Britain and Europe"
  },
  {
    name: "Victorian Era",
    era_code: "industrial",
    start_year: 1837,
    end_year: 1901,
    description: "British Empire at its height"
  },
  {
    name: "Modern Era",
    era_code: "modern",
    start_year: 1900,
    end_year: 1945,
    description: "World Wars, modernism, technological advancement"
  },
  {
    name: "Contemporary Era",
    era_code: "contemporary",
    start_year: 1945,
    end_year: nil,
    description: "Post-WWII to present day"
  }
]

historical_periods.each do |period|
  HistoricalPeriod.find_or_create_by!(era_code: period[:era_code], name: period[:name]) do |p|
    p.start_year = period[:start_year]
    p.end_year = period[:end_year]
    p.description = period[:description]
  end
end

puts "Created #{HistoricalPeriod.count} historical periods"

# Create admin user in development
if Rails.env.development?
  puts "Creating development admin user..."

  admin = User.find_or_create_by!(email_address: "admin@geofences.local") do |u|
    u.password = "password123"
    u.name = "Admin User"
    u.role = "admin"
  end

  puts "Admin user created: #{admin.email_address}"

  # Create sample map
  if admin.maps.empty?
    puts "Creating sample map..."

    map = admin.maps.create!(
      name: "Ancient Rome",
      description: "Historical boundaries of Rome through the ages",
      default_zoom: 12,
      status: "published"
    )
    map.set_center(12.4964, 41.9028)
    map.save!

    # Create sample geofence (simplified Rome boundary)
    factory = RGeo::Geographic.spherical_factory(srid: 4326)

    # Approximate ancient Rome city walls (simplified)
    rome_coords = [
      [12.4736, 41.8956],
      [12.4836, 41.8856],
      [12.4936, 41.8876],
      [12.5036, 41.8956],
      [12.5086, 41.9056],
      [12.5036, 41.9156],
      [12.4936, 41.9206],
      [12.4836, 41.9186],
      [12.4736, 41.9106],
      [12.4736, 41.8956]  # Close the polygon
    ]

    points = rome_coords.map { |c| factory.point(c[0], c[1]) }
    ring = factory.linear_ring(points)
    polygon = factory.polygon(ring)

    roman_period = HistoricalPeriod.find_by(name: "Roman Empire")

    geofence = map.geofences.create!(
      name: "Ancient Rome City Walls",
      description: "Approximate boundaries of ancient Rome during the Imperial period",
      boundary: polygon,
      historical_period: roman_period,
      start_year: -27,
      end_year: 476,
      source: "manual",
      curated: true,
      style: {
        fillColor: "#8B4513",
        strokeColor: "#5D3A1A",
        opacity: 0.4
      }
    )

    puts "Created sample geofence: #{geofence.name}"
  end
end

puts "Seeding complete!"
