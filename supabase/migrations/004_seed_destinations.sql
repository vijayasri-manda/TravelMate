-- ============================================================================
-- TravelMate Phase 2 — Migration 004: Starter Destination Catalog Seed
-- ============================================================================
-- NOTE: Clearly labeled starter catalog with real geographic coordinates
-- (OpenStreetMap WGS84). Safe to re-run via ON CONFLICT DO NOTHING.

INSERT INTO public.destinations (
  name,
  country,
  state,
  city,
  description,
  category,
  image_url,
  latitude,
  longitude,
  estimated_daily_budget,
  best_time_to_visit,
  is_featured
)
VALUES
  (
    'Palolem Beach',
    'India',
    'Goa',
    'Canacona',
    'A crescent-shaped tropical bay framed by coconut palms, calm waters for kayaking, and relaxed beachside shacks.',
    'Beaches',
    'https://images.unsplash.com/photo-1512343879784-a960bf40e7f2?auto=format&fit=crop&w=1200&q=80',
    15.010000,
    74.023300,
    45.00,
    'November to February',
    true
  ),
  (
    'Manali & Solang Valley',
    'India',
    'Himachal Pradesh',
    'Manali',
    'High-altitude Himalayan valley known for pine forests, alpine meadows, snow sports, and scenic mountain passes.',
    'Mountains',
    'https://images.unsplash.com/photo-1626621341517-bbf3d9990a23?auto=format&fit=crop&w=1200&q=80',
    32.243200,
    77.189200,
    55.00,
    'March to June, December to February',
    true
  ),
  (
    'Hampi Heritage Ruins',
    'India',
    'Karnataka',
    'Hampi',
    'UNESCO World Heritage landscape of Vijayanagara temples, monolithic carvings, and dramatic granite boulder hills along the Tungabhadra River.',
    'Historical places',
    'https://images.unsplash.com/photo-1600100397608-f010f423b971?auto=format&fit=crop&w=1200&q=80',
    15.335000,
    76.460000,
    38.00,
    'October to February',
    true
  ),
  (
    'Varanasi Ghats',
    'India',
    'Uttar Pradesh',
    'Varanasi',
    'One of the world''s oldest continuously inhabited spiritual cities, famed for sunrise boat rides and evening Ganga Aarti.',
    'Religious destinations',
    'https://images.unsplash.com/photo-1561361513-2d000a50f0dc?auto=format&fit=crop&w=1200&q=80',
    25.317600,
    82.973900,
    35.00,
    'October to March',
    false
  ),
  (
    'Rishikesh Whitewater & Trails',
    'India',
    'Uttarakhand',
    'Rishikesh',
    'Adventure capital along the Ganges offering Class III–IV river rafting, cliff jumping, bungee jumping, and Himalayan foothills treks.',
    'Adventure destinations',
    'https://images.unsplash.com/photo-1596021688656-35fdc9ed0274?auto=format&fit=crop&w=1200&q=80',
    30.086900,
    78.267600,
    42.00,
    'September to November, March to May',
    true
  ),
  (
    'Jim Corbett National Park',
    'India',
    'Uttarakhand',
    'Ramnagar',
    'India''s oldest national park spanning riverine grasslands and sal forests, renowned for Bengal tiger safaris and birdwatching.',
    'Wildlife',
    'https://images.unsplash.com/photo-1549366021-9f761d450615?auto=format&fit=crop&w=1200&q=80',
    29.530000,
    78.774700,
    75.00,
    'November to June',
    false
  ),
  (
    'Munnar Tea Hills',
    'India',
    'Kerala',
    'Munnar',
    'Misty Western Ghats hill station covered in emerald tea estates, waterfalls, and cool mountain viewpoints.',
    'Hill stations',
    'https://images.unsplash.com/photo-1593693397690-362cb9666fc2?auto=format&fit=crop&w=1200&q=80',
    10.088900,
    77.059500,
    48.00,
    'September to March',
    true
  ),
  (
    'Kyoto Cultural District',
    'Japan',
    'Kyoto Prefecture',
    'Kyoto',
    'Historic Japanese capital blending serene Zen gardens, Fushimi Inari torii gates, Arashiyama bamboo groves, and traditional tea houses.',
    'International destinations',
    'https://images.unsplash.com/photo-1493976040374-85c8e12f0c0e?auto=format&fit=crop&w=1200&q=80',
    35.011600,
    135.768100,
    140.00,
    'March to May, October to November',
    true
  ),
  (
    'Interlaken Alpine Region',
    'Switzerland',
    'Bern',
    'Interlaken',
    'Gateway to the Jungfrau region set between Lakes Thun and Brienz, ideal for scenic rail journeys, paragliding, and alpine hikes.',
    'International destinations',
    'https://images.unsplash.com/photo-1530122037265-a5f1f91d3b99?auto=format&fit=crop&w=1200&q=80',
    46.686300,
    7.863200,
    190.00,
    'June to September, December to March',
    true
  ),
  (
    'Bali Nusa Dua & Uluwatu',
    'Indonesia',
    'Bali',
    'Uluwatu',
    'Dramatic limestone sea cliffs, surf breaks, cliffside temples, and turquoise coastal coves.',
    'Beaches',
    'https://images.unsplash.com/photo-1537996194471-e657df975ab4?auto=format&fit=crop&w=1200&q=80',
    -8.829100,
    115.084900,
    85.00,
    'April to October',
    false
  )
ON CONFLICT (name, country) DO NOTHING;

