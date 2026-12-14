// Bagan Senja data: 16 original species, 4 spots, 4 watches of the day, baits and rods.
// Every number here is a gameplay lever: where a fish lives, when it feeds, what it
// bites, how hard it fights and what the market pays for it.

export const TIMES = [
  { id: 'fajar', name: 'Fajar', en: 'Dawn', sky: ['#2b4a6b', '#e8906f', '#ffd9a0'], sun: 0.16, water: ['#1d4a63', '#0d2c42'], glow: '#ffb37a' },
  { id: 'siang', name: 'Siang', en: 'Midday', sky: ['#3f8fc4', '#9fd4e8', '#e8f6f2'], sun: 0.78, water: ['#1f6f8b', '#0e4059'], glow: '#fff3c4' },
  { id: 'senja', name: 'Senja', en: 'Dusk', sky: ['#2a2a55', '#c65d3b', '#ffb36b'], sun: 0.10, water: ['#274b66', '#10283e'], glow: '#ff9d5c' },
  { id: 'malam', name: 'Malam', en: 'Night', sky: ['#060d24', '#14264a', '#2b4468'], sun: -1, water: ['#10283e', '#061626'], glow: '#ffe9b0' },
];

export const SPOTS = [
  { id: 'dermaga', name: 'Dermaga Bambu', en: 'Bamboo Pier', depth: '2 m', note: 'Shallows. Small fish, fast bites.', bite: 1.25, sizeBias: 0.8 },
  { id: 'karang', name: 'Karang Dangkal', en: 'Shallow Reef', depth: '6 m', note: 'Reef fish guard the coral heads.', bite: 1.0, sizeBias: 1.0 },
  { id: 'muara', name: 'Muara Bakau', en: 'Mangrove Mouth', depth: '4 m', note: 'Brackish giants lurk in the roots.', bite: 0.85, sizeBias: 1.15 },
  { id: 'bagan', name: 'Bagan Tengah', en: 'The Stilt Platform', depth: '14 m', note: 'Deep water under the lamps. Legends rise at night.', bite: 0.75, sizeBias: 1.35 },
];

export const BAITS = [
  { id: 'cacing', name: 'Cacing Tanah', en: 'Earthworm', price: 2, note: 'Everything nibbles it.' },
  { id: 'udang', name: 'Udang Hidup', en: 'Live Shrimp', price: 6, note: 'Reef hunters cannot resist.' },
  { id: 'cumi', name: 'Cumi Potong', en: 'Cut Squid', price: 9, note: 'Big mouths, deep water.' },
  { id: 'kilau', name: 'Umpan Kilau', en: 'Glimmer Lure', price: 16, note: 'Flashes like a falling star. Rare fish notice.' },
];

export const RODS = [
  { id: 'bambu', name: 'Joran Bambu', en: 'Bamboo Rod', price: 0, reel: 1.0, band: 1.0, note: 'Grandfather\u2019s rod. Honest.' },
  { id: 'rotan', name: 'Joran Rotan', en: 'Rattan Rod', price: 180, reel: 1.25, band: 1.18, note: 'Wider safe band, faster reel.' },
  { id: 'karbon', name: 'Joran Karbon', en: 'Carbon Rod', price: 520, reel: 1.55, band: 1.38, note: 'Feather light, iron strong.' },
  { id: 'petir', name: 'Joran Petir', en: 'Lightning Rod', price: 1400, reel: 1.9, band: 1.6, note: 'Built for the Naga Muara.' },
];

// body: length/height ratio, tail: fork|round|fan|eel|ray, pattern: plain|stripe|spot|band|glow
export const SPECIES = [
  { id: 'teri', name: 'Teri Perak', en: 'Silver Anchovy', rarity: 1, kg: [0.02, 0.12], priceKg: 40, strength: 0.25, body: [3.4, 0.32], tail: 'fork', pattern: 'plain', colors: ['#cfe6ef', '#7fb3c8', '#eaf7fb'], spots: [3, 2, 1, 0.4], times: [1.4, 1, 1.2, 0.6], baits: { cacing: 1.4 } },
  { id: 'belanak', name: 'Belanak', en: 'Mullet', rarity: 1, kg: [0.15, 0.7], priceKg: 55, strength: 0.45, body: [3.0, 0.42], tail: 'fork', pattern: 'stripe', colors: ['#b9c9c2', '#6f8f86', '#eef3ec'], spots: [2.4, 1, 1.6, 0.5], times: [1.3, 1.2, 1, 0.4], baits: { cacing: 1.5 } },
  { id: 'kembung', name: 'Kembung', en: 'Mackerel', rarity: 1, kg: [0.2, 0.9], priceKg: 70, strength: 0.6, body: [3.1, 0.45], tail: 'fork', pattern: 'band', colors: ['#5f8fa8', '#2e5a73', '#dceef2'], spots: [1.4, 2, 0.8, 1.4], times: [1.5, 0.8, 1.4, 0.7], baits: { cacing: 1.2, udang: 1.3 } },
  { id: 'bandeng', name: 'Bandeng', en: 'Milkfish', rarity: 2, kg: [0.5, 2.2], priceKg: 85, strength: 0.8, body: [3.2, 0.5], tail: 'fork', pattern: 'plain', colors: ['#d7e4e2', '#8fb0ac', '#ffffff'], spots: [2.2, 0.8, 1.8, 0.6], times: [1.4, 1.1, 1.1, 0.5], baits: { cacing: 1.6 } },
  { id: 'baronang', name: 'Baronang', en: 'Rabbitfish', rarity: 2, kg: [0.3, 1.4], priceKg: 110, strength: 0.7, body: [2.2, 0.78], tail: 'fan', pattern: 'spot', colors: ['#c9b458', '#7a6a2a', '#f4e9b8'], spots: [0.8, 2.6, 1, 0.5], times: [1.2, 1.4, 0.9, 0.3], baits: { udang: 1.4, cacing: 1.1 } },
  { id: 'bawal', name: 'Bawal Emas', en: 'Golden Pomfret', rarity: 2, kg: [0.4, 1.8], priceKg: 150, strength: 0.9, body: [1.7, 0.95], tail: 'fan', pattern: 'plain', colors: ['#e8c96a', '#a8842f', '#fdf3cf'], spots: [1.2, 1.6, 1.2, 0.9], times: [1, 1.3, 1.2, 0.5], baits: { udang: 1.5 } },
  { id: 'layur', name: 'Layur Perak', en: 'Silver Cutlass', rarity: 2, kg: [0.3, 1.6], priceKg: 130, strength: 0.85, body: [4.6, 0.3], tail: 'eel', pattern: 'plain', colors: ['#d9e8f2', '#93b4cc', '#ffffff'], spots: [0.5, 1.2, 1, 2.2], times: [0.7, 0.5, 1.3, 1.8], baits: { cumi: 1.5, kilau: 1.3 } },
  { id: 'tongkol', name: 'Tongkol', en: 'Little Tuna', rarity: 3, kg: [0.8, 4.5], priceKg: 140, strength: 1.5, body: [2.9, 0.58], tail: 'fork', pattern: 'stripe', colors: ['#3d6e96', '#1d4262', '#d7ecf5'], spots: [0.4, 1.4, 0.5, 2.4], times: [1.5, 0.9, 1.5, 0.8], baits: { cumi: 1.6, udang: 1.2 } },
  { id: 'kakap', name: 'Kakap Merah', en: 'Red Snapper', rarity: 3, kg: [0.7, 5.0], priceKg: 220, strength: 1.6, body: [2.5, 0.66], tail: 'fan', pattern: 'plain', colors: ['#d95f4b', '#93302a', '#ffd9c2'], spots: [0.5, 2.8, 1.2, 1.6], times: [1.1, 0.8, 1.5, 1.2], baits: { udang: 1.8, cumi: 1.3 } },
  { id: 'kerapu', name: 'Kerapu Karang', en: 'Reef Grouper', rarity: 3, kg: [0.8, 6.0], priceKg: 260, strength: 1.9, body: [2.3, 0.72], tail: 'round', pattern: 'spot', colors: ['#8a6a4a', '#543d28', '#e8d9bd'], spots: [0.3, 3.0, 1.4, 1.2], times: [0.9, 0.7, 1.3, 1.5], baits: { udang: 1.6, cumi: 1.5 } },
  { id: 'cakalang', name: 'Cakalang', en: 'Skipjack', rarity: 3, kg: [1.0, 6.5], priceKg: 190, strength: 2.0, body: [3.0, 0.55], tail: 'fork', pattern: 'stripe', colors: ['#46689e', '#243d66', '#e6f0fa'], spots: [0.2, 1.2, 0.4, 2.8], times: [1.6, 1, 1.4, 0.7], baits: { cumi: 1.7, kilau: 1.4 } },
  { id: 'lele', name: 'Lele Muara', en: 'Estuary Catfish', rarity: 3, kg: [1.2, 8.0], priceKg: 170, strength: 2.1, body: [3.6, 0.5], tail: 'round', pattern: 'plain', colors: ['#5c5a6e', '#333145', '#cfc9dd'], spots: [0.8, 0.4, 3.0, 1.0], times: [0.8, 0.5, 1.4, 2.0], baits: { cacing: 1.5, cumi: 1.6 } },
  { id: 'pari', name: 'Pari Bintik', en: 'Spotted Ray', rarity: 4, kg: [2.0, 14], priceKg: 240, strength: 2.6, body: [1.5, 0.5], tail: 'ray', pattern: 'spot', colors: ['#6e7f9e', '#3d4a68', '#e9eefb'], spots: [0.3, 1.4, 1.8, 1.8], times: [0.7, 0.6, 1.2, 1.9], baits: { cumi: 1.9 } },
  { id: 'kaca', name: 'Ikan Kaca', en: 'Glassfish', rarity: 4, kg: [0.1, 0.5], priceKg: 1600, strength: 1.1, body: [2.6, 0.6], tail: 'fan', pattern: 'glow', colors: ['#bfeef2', '#6fc3d9', '#ffffff'], spots: [0.6, 1.6, 0.8, 1.6], times: [1.3, 0.4, 1.2, 1.7], baits: { kilau: 2.6 } },
  { id: 'arwana', name: 'Arwana Senja', en: 'Dusk Arowana', rarity: 5, kg: [1.5, 7.0], priceKg: 900, strength: 2.8, body: [3.8, 0.48], tail: 'fan', pattern: 'band', colors: ['#e08a3c', '#9c4a1e', '#ffe3b8'], spots: [0.2, 0.6, 2.2, 1.8], times: [0.5, 0.3, 2.4, 1.4], baits: { kilau: 2.2, udang: 1.4 } },
  { id: 'naga', name: 'Naga Muara', en: 'Estuary Dragon', rarity: 5, kg: [6, 28], priceKg: 650, strength: 3.6, body: [4.8, 0.42], tail: 'eel', pattern: 'glow', colors: ['#3f7d5c', '#1e4a34', '#d8f2c9'], spots: [0.05, 0.3, 1.6, 2.4], times: [0.3, 0.1, 1.2, 2.6], baits: { cumi: 2.0, kilau: 1.8 } },
];

export const RARITY_NAMES = ['', 'Common', 'Uncommon', 'Rare', 'Epic', 'Legendary'];
export const DAY_QUOTA = 600; // coins of fish the village kitchen asks for each day
