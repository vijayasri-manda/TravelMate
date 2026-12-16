-- ============================================================================
-- TravelMate Phase 4 — Migration 007: Extended Sample Destination Catalog
-- ============================================================================
-- NOTE: Sample development catalog with real OpenStreetMap WGS84 coordinates
-- and illustrative daily budget estimates (USD/day). Clearly labeled as sample
-- starter data; safe to re-run without duplicating existing records.

-- Enrich existing Phase 2 seed entries with attractions and travel styles
UPDATE public.destinations
SET
  attractions = ARRAY['Palolem Crescent Bay', 'Butterfly Beach', 'Cabo de Rama Fort', 'Backwater Kayaking'],
  travel_styles = ARRAY['Solo Explorer', 'Budget & Backpacker', 'Friends & Group']
WHERE name = 'Palolem Beach' AND country = 'India' AND array_length(attractions, 1) IS NULL;

UPDATE public.destinations
SET
  attractions = ARRAY['Solang Valley', 'Rohtang Pass', 'Hadimba Devi Temple', 'Old Manali Cafes'],
  travel_styles = ARRAY['Adventure & Trekking', 'Friends & Group', 'Family Vacation']
WHERE name = 'Manali & Solang Valley' AND country = 'India' AND array_length(attractions, 1) IS NULL;

UPDATE public.destinations
SET
  attractions = ARRAY['Virupaksha Temple', 'Vittala Stone Chariot', 'Matanga Hill Sunrise', 'Tungabhadra Coracle Ride'],
  travel_styles = ARRAY['Cultural & Heritage', 'Budget & Backpacker', 'Solo Explorer']
WHERE name = 'Hampi Heritage Ruins' AND country = 'India' AND array_length(attractions, 1) IS NULL;

UPDATE public.destinations
SET
  attractions = ARRAY['Dashashwamedh Ghat', 'Kashi Vishwanath Corridor', 'Assi Ghat Sunrise', 'Sarnath Stupa'],
  travel_styles = ARRAY['Cultural & Heritage', 'Solo Explorer']
WHERE name = 'Varanasi Ghats' AND country = 'India' AND array_length(attractions, 1) IS NULL;

UPDATE public.destinations
SET
  attractions = ARRAY['Laxman Jhula', 'Ganga Whitewater Rafting', 'Neer Garh Waterfall', 'Beatles Ashram'],
  travel_styles = ARRAY['Adventure & Trekking', 'Budget & Backpacker', 'Solo Explorer']
WHERE name = 'Rishikesh Whitewater & Trails' AND country = 'India' AND array_length(attractions, 1) IS NULL;

UPDATE public.destinations
SET
  attractions = ARRAY['Dhikala Safari Zone', 'Bijrani Grassland', 'Garjiya Devi Temple', 'Kosi River Viewpoint'],
  travel_styles = ARRAY['Family Vacation', 'Adventure & Trekking']
WHERE name = 'Jim Corbett National Park' AND country = 'India' AND array_length(attractions, 1) IS NULL;

UPDATE public.destinations
SET
  attractions = ARRAY['Eravikulam National Park', 'Mattupetty Dam', 'Top Station Viewpoint', 'Tea Museum'],
  travel_styles = ARRAY['Family Vacation', 'Luxury & Relaxation', 'Cultural & Heritage']
WHERE name = 'Munnar Tea Hills' AND country = 'India' AND array_length(attractions, 1) IS NULL;

UPDATE public.destinations
SET
  attractions = ARRAY['Fushimi Inari Taisha', 'Arashiyama Bamboo Grove', 'Kinkaku-ji Golden Pavilion', 'Gion District'],
  travel_styles = ARRAY['Cultural & Heritage', 'Solo Explorer', 'Family Vacation']
WHERE name = 'Kyoto Cultural District' AND country = 'Japan' AND array_length(attractions, 1) IS NULL;

UPDATE public.destinations
SET
  attractions = ARRAY['Harder Kulm Viewpoint', 'Lake Brienz Cruise', 'Lauterbrunnen Valley', 'Jungfraujoch Rail'],
  travel_styles = ARRAY['Adventure & Trekking', 'Luxury & Relaxation', 'Family Vacation']
WHERE name = 'Interlaken Alpine Region' AND country = 'Switzerland' AND array_length(attractions, 1) IS NULL;

UPDATE public.destinations
SET
  attractions = ARRAY['Uluwatu Cliff Temple', 'Padang Padang Beach', 'Nusa Dua Reef', 'Kecak Sunset Amphitheater'],
  travel_styles = ARRAY['Solo Explorer', 'Luxury & Relaxation', 'Friends & Group']
WHERE name = 'Bali Nusa Dua & Uluwatu' AND country = 'Indonesia' AND array_length(attractions, 1) IS NULL;

-- Insert additional Indian & International destinations
INSERT INTO public.destinations (
  name, country, state, city, description, category, image_url,
  latitude, longitude, estimated_daily_budget, best_time_to_visit,
  is_featured, attractions, travel_styles
)
VALUES
  (
    'Ooty Nilgiri Hills',
    'India', 'Tamil Nadu', 'Ooty',
    'Classic Nilgiri hill station featuring eucalyptus forests, heritage mountain railway rides, botanical gardens, and misty lakes.',
    'Hill stations',
    'https://images.unsplash.com/photo-1589308078059-be1415eab4c3?auto=format&fit=crop&w=1200&q=80',
    11.410200, 76.695000, 42.00, 'March to June, October to November',
    false,
    ARRAY['Nilgiri Mountain Railway', 'Government Botanical Garden', 'Doddabetta Peak', 'Ooty Lake'],
    ARRAY['Family Vacation', 'Budget & Backpacker']
  ),
  (
    'Jaipur Pink City',
    'India', 'Rajasthan', 'Jaipur',
    'Royal Rajasthani capital celebrated for sandstone palaces, hill forts, astronomical observatories, and vibrant bazaars.',
    'Historical places',
    'https://images.unsplash.com/photo-1477587458883-47145ed94245?auto=format&fit=crop&w=1200&q=80',
    26.912400, 75.787300, 50.00, 'October to March',
    true,
    ARRAY['Amber Fort', 'Hawa Mahal', 'City Palace', 'Jantar Mantar'],
    ARRAY['Cultural & Heritage', 'Family Vacation', 'Friends & Group']
  ),
  (
    'Hyderabad Heritage & Tech City',
    'India', 'Telangana', 'Hyderabad',
    'Historic Deccan metropolis uniting centuries-old Golconda architecture, bustling pearl markets, and lakeside promenades.',
    'Cities',
    'https://images.unsplash.com/photo-1572445271230-a78b5944a659?auto=format&fit=crop&w=1200&q=80',
    17.385000, 78.486700, 46.00, 'October to February',
    false,
    ARRAY['Charminar', 'Golconda Fort', 'Chowmahalla Palace', 'Hussain Sagar Lake'],
    ARRAY['Cultural & Heritage', 'Budget & Backpacker', 'Friends & Group']
  ),
  (
    'Srinagar & Kashmir Valley',
    'India', 'Jammu and Kashmir', 'Srinagar',
    'Alpine paradise famed for Dal Lake houseboats, Mughal terraced gardens, snow-capped peaks, and saffron meadows.',
    'Mountains',
    'https://images.unsplash.com/photo-1595815771614-ade9d652a65d?auto=format&fit=crop&w=1200&q=80',
    34.083700, 74.797300, 68.00, 'April to October, December to February',
    true,
    ARRAY['Dal Lake Shikara Ride', 'Nishat Bagh', 'Gulmarg Gondola', 'Pahalgam Betaab Valley'],
    ARRAY['Family Vacation', 'Luxury & Relaxation', 'Adventure & Trekking']
  ),
  (
    'Coorg Coffee Highlands',
    'India', 'Karnataka', 'Madikeri',
    'Misty Western Ghats district woven with Arabica coffee estates, spice trails, abbey cascades, and wildlife sanctuaries.',
    'Hill stations',
    'https://images.unsplash.com/photo-1582510003544-4d00b7f74220?auto=format&fit=crop&w=1200&q=80',
    12.424400, 75.738200, 52.00, 'October to March',
    false,
    ARRAY['Abbey Falls', 'Raja''s Seat', 'Dubare Elephant Camp', 'Talacauvery'],
    ARRAY['Family Vacation', 'Friends & Group', 'Luxury & Relaxation']
  ),
  (
    'Athirappilly & Vazhachal Falls',
    'India', 'Kerala', 'Athirappilly',
    'Towering 80-foot rainforest waterfall along the Chalakudy River surrounded by Sholayar forest canopies.',
    'Waterfalls',
    'https://images.unsplash.com/photo-1432405972618-c60b0225b8f9?auto=format&fit=crop&w=1200&q=80',
    10.285100, 76.569800, 36.00, 'June to January',
    false,
    ARRAY['Athirappilly Main Cascade', 'Vazhachal Falls', 'Charpa Falls', 'Sholayar Forest Drive'],
    ARRAY['Friends & Group', 'Budget & Backpacker', 'Adventure & Trekking']
  ),
  (
    'Havelock Island, Andaman',
    'India', 'Andaman and Nicobar Islands', 'Swaraj Dweep',
    'Pristine Bay of Bengal archipelago celebrated for Radhanagar white sands, coral reefs, and bioluminescent kayaking.',
    'Beaches',
    'https://images.unsplash.com/photo-1586500036706-41963de24d8b?auto=format&fit=crop&w=1200&q=80',
    11.976100, 92.987600, 82.00, 'November to April',
    true,
    ARRAY['Radhanagar Beach', 'Elephant Beach Snorkeling', 'Kalapathar Beach', 'Cellular Jail (Port Blair)'],
    ARRAY['Adventure & Trekking', 'Luxury & Relaxation', 'Friends & Group']
  ),
  (
    'Paris Seine & Landmarks',
    'France', 'Île-de-France', 'Paris',
    'Iconic European capital of riverside boulevards, world-class art museums, historic quarters, and patisserie cafés.',
    'International destinations',
    'https://images.unsplash.com/photo-1502602898657-3e91760cbb34?auto=format&fit=crop&w=1200&q=80',
    48.856600, 2.352200, 175.00, 'April to June, September to October',
    true,
    ARRAY['Eiffel Tower', 'Louvre Museum', 'Montmartre Basilica', 'Seine River Walk'],
    ARRAY['Cultural & Heritage', 'Luxury & Relaxation', 'Solo Explorer']
  ),
  (
    'Tokyo Shibuya & Asakusa',
    'Japan', 'Tokyo', 'Tokyo',
    'Electric blend of centuries-old Edo shrines, neon skylines, tranquil imperial gardens, and neighborhood ramen alleys.',
    'Cities',
    'https://images.unsplash.com/photo-1540959733332-eab4deabeeaf?auto=format&fit=crop&w=1200&q=80',
    35.676200, 139.650300, 155.00, 'March to May, October to November',
    true,
    ARRAY['Senso-ji Temple', 'Shibuya Crossing', 'Meiji Jingu Shrine', 'Shinjuku Gyoen'],
    ARRAY['Solo Explorer', 'Cultural & Heritage', 'Friends & Group']
  ),
  (
    'Singapore Marina & Gardens',
    'Singapore', 'Central Region', 'Singapore',
    'Lush island city-state combining futuristic botanical domes, waterfront architecture, hawker food heritage, and Sentosa beaches.',
    'Cities',
    'https://images.unsplash.com/photo-1525625293386-3f8f99389edd?auto=format&fit=crop&w=1200&q=80',
    1.352100, 103.819800, 150.00, 'February to April, July to September',
    false,
    ARRAY['Gardens by the Bay', 'Marina Bay Sands SkyPark', 'Jewel Changi Rain Vortex', 'Sentosa Island'],
    ARRAY['Family Vacation', 'Luxury & Relaxation', 'Solo Explorer']
  ),
  (
    'Bangkok Riverside & Temples',
    'Thailand', 'Bangkok', 'Bangkok',
    'Vibrant Southeast Asian hub of gilded Chao Phraya temples, floating markets, rooftop views, and street-food districts.',
    'International destinations',
    'https://images.unsplash.com/photo-1508009603885-50cf7c579365?auto=format&fit=crop&w=1200&q=80',
    13.756300, 100.501800, 62.00, 'November to February',
    false,
    ARRAY['Grand Palace & Wat Phra Kaew', 'Wat Arun', 'Chao Phraya Ferry', 'Chatuchak Market'],
    ARRAY['Budget & Backpacker', 'Friends & Group', 'Cultural & Heritage']
  ),
  (
    'Dubai Marina & Desert',
    'United Arab Emirates', 'Dubai', 'Dubai',
    'Cosmopolitan desert metropolis showcasing record-breaking skyscrapers, historic Al Fahidi creek quarters, and dune safaris.',
    'Cities',
    'https://images.unsplash.com/photo-1512453979798-5ea266f8880c?auto=format&fit=crop&w=1200&q=80',
    25.204800, 55.270800, 185.00, 'November to March',
    false,
    ARRAY['Burj Khalifa', 'Dubai Creek & Gold Souk', 'Palm Jumeirah', 'Desert Conservation Reserve'],
    ARRAY['Luxury & Relaxation', 'Family Vacation', 'Friends & Group']
  ),
  (
    'Rome Ancient Forum',
    'Italy', 'Lazio', 'Rome',
    'Open-air museum of Roman amphitheaters, Renaissance fountains, cobblestone piazzas, and trattoria alleys.',
    'Historical places',
    'https://images.unsplash.com/photo-1552832230-c0197dd311b5?auto=format&fit=crop&w=1200&q=80',
    41.902800, 12.496400, 145.00, 'April to June, September to October',
    false,
    ARRAY['Colosseum', 'Roman Forum', 'Trevi Fountain', 'Pantheon'],
    ARRAY['Cultural & Heritage', 'Solo Explorer', 'Family Vacation']
  ),
  (
    'London Thames & Museums',
    'United Kingdom', 'Greater London', 'London',
    'Historic maritime and cultural capital filled with royal parks, West End theaters, world museums, and riverside markets.',
    'Cities',
    'https://images.unsplash.com/photo-1513635269975-59663e0ac1ad?auto=format&fit=crop&w=1200&q=80',
    51.507400, -0.127800, 165.00, 'May to September',
    false,
    ARRAY['Tower of London', 'British Museum', 'Borough Market', 'Hyde Park'],
    ARRAY['Cultural & Heritage', 'Family Vacation', 'Solo Explorer']
  ),
  (
    'Maldives Coral Atolls',
    'Maldives', 'Kaafu Atoll', 'Malé',
    'Crystal-clear Indian Ocean lagoon islands known for overwater villas, manta ray snorkeling, and coral sandbanks.',
    'Beaches',
    'https://images.unsplash.com/photo-1514282401047-d79a71a590e8?auto=format&fit=crop&w=1200&q=80',
    4.175500, 73.509300, 240.00, 'November to April',
    true,
    ARRAY['Maafushi Reef', 'Banana Reef Dive Site', 'Vaadhoo Sea of Stars', 'Hulhumalé Lagoon'],
    ARRAY['Luxury & Relaxation', 'Adventure & Trekking']
  )
ON CONFLICT (name, country) DO NOTHING;

