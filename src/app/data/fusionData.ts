// Fusion Lab Data

export const CULINARY_INGREDIENTS = {
  'West Africa': [
    'Jollof Rice Base',
    'Egusi Stew',
    'Fufu Dough',
    'Suya Spice Blend',
    'Palm Oil',
    'Groundnut Paste',
    'Hibiscus Petals',
    'Plantain',
    'Yam',
    'Cassava',
    'Okra',
    'Millet',
    'Sorghum',
    'Tamarind Pods',
    'Baobab Powder'
  ],
  'East Asia': [
    'Miso Paste',
    'Dashi Broth',
    'Gochujang',
    'Matcha',
    'Soy Sauce',
    'Rice Vinegar',
    'Sesame Oil',
    'Nori Seaweed',
    'Mirin',
    'Kimchi Base',
    'Shaoxing Wine',
    'Five Spice',
    'Star Anise',
    'Szechuan Peppercorns',
    'Black Vinegar'
  ],
  'South America': [
    'Aji Amarillo',
    'Quinoa',
    'Chimichurri',
    'Açaí',
    'Dulce de Leche',
    'Yuca',
    'Black Beans',
    'Annatto Seeds',
    'Cachaça',
    'Guarana',
    'Purple Corn',
    'Lucuma',
    'Oca',
    'Pepitas',
    'Passion Fruit'
  ],
  'Mediterranean': [
    'Harissa',
    'Za\'atar',
    'Tahini',
    'Preserved Lemon',
    'Olive Oil',
    'Sumac',
    'Pomegranate Molasses',
    'Feta Cheese',
    'Figs',
    'Saffron',
    'Rose Water',
    'Orange Blossom',
    'Labneh',
    'Pine Nuts',
    'Freekeh'
  ],
  'South Asia': [
    'Garam Masala',
    'Tamarind',
    'Ghee',
    'Paneer',
    'Curry Leaves',
    'Coconut Cream',
    'Turmeric Root',
    'Cardamom',
    'Fenugreek',
    'Mustard Seeds',
    'Jaggery',
    'Atta Flour',
    'Asafoetida',
    'Chana Dal',
    'Mango Powder'
  ],
  'North America': [
    'Maple Glaze',
    'Cornbread',
    'Chipotle',
    'Wild Salmon',
    'Bourbon',
    'Cranberries',
    'Pecans',
    'Bison',
    'Hatch Chiles',
    'Sourdough Starter',
    'Apple Cider',
    'Molasses',
    'Wild Rice',
    'Juniper Berries',
    'Smoked Salt'
  ],
  'Oceania': [
    'Lemon Myrtle',
    'Wattleseed',
    'Manuka Honey',
    'Kumara',
    'Macadamia',
    'Finger Lime',
    'Bush Tomato',
    'Kakadu Plum',
    'Davidson Plum',
    'Pepperberry',
    'Sea Lettuce',
    'Warrigal Greens',
    'Quandong',
    'Riberry',
    'Mountain Pepper'
  ]
} as const;

export const MUSIC_ELEMENTS = {
  melody: {
    label: 'Melody',
    description: 'The main tune',
    options: [
      'Appalachian Ballad',
      'Carnatic Raga',
      'West African Griot',
      'Andean Panpipe',
      'Celtic Lament',
      'Arabic Maqam',
      'Blues Call',
      'Nordic Folk',
      'Aboriginal Songline',
      'Klezmer Line'
    ]
  },
  lyrics: {
    label: 'Lyrics',
    description: 'Story/message',
    options: [
      'Haiku Whisper',
      'Griotic Praise',
      'Protest Chant',
      'Love Serenade',
      'Epic Oral History',
      'Sacred Mantra',
      'Street Poetry',
      'Work Song',
      'Lullaby',
      'Drinking Toast'
    ]
  },
  rhythm: {
    label: 'Rhythm',
    description: 'Beat/tempo',
    options: [
      'Afrobeat Polyrhythm',
      'Cumbia Footstep',
      'Taiko Drive',
      'Flamenco Compás',
      'New Orleans Secondline',
      'Hindustani Tala',
      'Electronic Pulse',
      'Reggae Skank',
      'Samba Batucada',
      'Irish Jig'
    ]
  },
  harmony: {
    label: 'Harmony',
    description: 'Chords/depth',
    options: [
      'Jazz Voicing',
      'Gamelan Overtone',
      'Gospel Choir',
      'Nordic Drone',
      'Bossa Nova Tension',
      'Kora Shimmer',
      'Throat Singing Layer',
      'Barbershop Stack',
      'Doo-Wop Sweet',
      'Balkan Dissonance'
    ]
  },
  structure: {
    label: 'Structure',
    description: 'Arrangement',
    options: [
      'Call & Response',
      'Verse-Chorus-Bridge',
      'Through-Composed',
      'Cyclic Loop',
      'Sufi Rotation',
      'Drum Circle Swell',
      'Binary Form',
      'Rondo',
      'Theme & Variations',
      'Free Form'
    ]
  }
} as const;

// Fusion name generator (simple hash-based selection)
const hashCode = (str: string): number => {
  let hash = 0;
  for (let i = 0; i < str.length; i++) {
    const char = str.charCodeAt(i);
    hash = ((hash << 5) - hash) + char;
    hash = hash & hash;
  }
  return Math.abs(hash);
};

const CULINARY_FUSION_NAMES = [
  'Savannaborn Ramen',
  'Desert Bloom Bowl',
  'Mountain Meets Sea',
  'Spice Road Symphony',
  'Cross-Continental Comfort',
  'Heritage Harvest',
  'Oceanic Earthen Pot',
  'Equatorial Fusion',
  'Ancient Modern Mash',
  'Global Hearth Feast',
  'Terroir Transformation',
  'Nomadic Nourishment',
  'Culinary Convergence',
  'Flavor Diaspora',
  'Border-Crossing Bites',
  'Ancestral Remix',
  'Market Crossing',
  'Pantry Without Borders',
  'Sacred Secular Plate',
  'Time-Traveling Taste'
];

const CULINARY_FUSION_DESCRIPTIONS = [
  'A harmonious collision where umami depth meets bold heat, creating layers that dance between comfort and adventure.',
  'Earthy roots intertwine with bright citrus notes, bringing together ancient techniques and modern sensibilities.',
  'The warmth of slow-cooked tradition embraces the punch of fermented funk in unexpected harmony.',
  'Sweet, savory, and sour converge in a dish that tells a story of trade routes and cultural exchange.',
  'Textures clash and complement—creamy meets crispy, tender meets chewy—in a single transcendent bite.',
  'Aromatic spices whisper tales of distant markets while familiar ingredients ground you in place.',
  'A marriage of preservation techniques: pickled, smoked, and fresh elements share one glorious plate.',
  'Rich, indulgent flavors balance with clean, bright notes for a surprisingly light yet deeply satisfying experience.',
  'Humble staples elevated through fusion alchemy, proving that greatness need not be expensive.',
  'Fire and ice, hot and cool, creating temperature contrasts that awaken every taste receptor.',
  'Protein cooked in an unexpected medium, wrapped in leaves from another continent, finished with herbs from a third.',
  'A grain from one land cradles a stew from another, topped with garnishes that span three more regions.',
  'Ancient fermentation meets modern flash—time-honored patience paired with contemporary speed.',
  'Sweet foundations meet savory toppings in a reversal that somehow makes perfect culinary sense.',
  'The essence of a celebration dish merged with everyday ingredients, democratizing luxury.',
  'Street food sophistication: humble beginnings transformed through refined technique and bold pairings.',
  'Bitter, sweet, salty, sour, and umami all present in perfect proportion—the five tastes united.',
  'A comfort food base elevated with elegant technique and surprising garnishes from across the globe.',
  'Vegan transformation of a meat-centric classic using plants from entirely different culinary traditions.',
  'The soul food of two continents collides, creating comfort that transcends individual heritage.'
];

const MUSIC_FUSION_NAMES = [
  'Rhythmic Dharma',
  'Ancestral Electric',
  'Desert Blues Pulse',
  'Arctic Soul Fire',
  'Griot Gospel',
  'Nomadic Jazz Stream',
  'Oceanic Boom Bap',
  'Celtic Cumbia Wave',
  'Balkan Bass Drop',
  'Throat Singing Disco',
  'Raga & Rhyme',
  'Flamenco Funk',
  'Nordic Afrobeat',
  'Klezmer Trap',
  'Gamelan Groove',
  'Aboriginal Electronica',
  'Taiko Techno',
  'Sacred Street Sound',
  'Call-Response Crescendo',
  'Polyrhythmic Prayer'
];

const MUSIC_FUSION_DESCRIPTIONS = [
  'Hypnotic percussion patterns weave beneath soaring melodic lines, creating meditative intensity.',
  'Traditional instrumentation electrified with modern production, honoring roots while reaching forward.',
  'Gritty blues honesty rides on unexpected rhythmic foundations, creating soulful dissonance.',
  'Sparse, cold beauty collides with warm, passionate expression in paradoxical perfect balance.',
  'Storytelling vocals blend with spiritual harmonies, creating narrative that transcends language.',
  'Improvisational freedom dances with structured repetition, balancing spontaneity and tradition.',
  'Island breeze melodies crash against urban beats in a collision that feels destined.',
  'Folk fiddle meets Latin rhythm in a danceable fusion that honors both lineages.',
  'Eastern European dissonance grounds electronic bass in organic, human complexity.',
  'Ancient vocal techniques reimagined through the lens of contemporary dance music.',
  'Classical Indian melodic systems meet Western hip-hop flow in unexpected synchronicity.',
  'Passionate rhythmic footwork provides the pulse for guitar that bends and wails with blues authority.',
  'Midnight sun melancholy infused with West African polyrhythmic joy creates bittersweet movement.',
  'Wedding dance energy channeled through trap hi-hats and 808s for a celebration that spans generations.',
  'Metallic shimmer and gong resonance transformed into danceable groove without losing mystical depth.',
  'Dreamtime meets digital, ancient songlines traced through synthesizer arpeggios.',
  'Military precision drumming reimagined as club-ready beats with ceremonial power intact.',
  'Church meets corner, devotional intensity fueling raw street expression.',
  'Back-and-forth dialogue structure amplified across genres, creating conversation through song.',
  'Multiple rhythmic layers from diverse traditions stack into unified driving force.'
];

export const generateCulinaryFusion = (ingredient1: string, ingredient2: string, region1: string, region2: string): {
  name: string;
  description: string;
  elements: string[];
} => {
  const hash = hashCode(ingredient1 + ingredient2 + region1 + region2);
  const nameIndex = hash % CULINARY_FUSION_NAMES.length;
  const descIndex = hash % CULINARY_FUSION_DESCRIPTIONS.length;
  return {
    name: CULINARY_FUSION_NAMES[nameIndex],
    description: CULINARY_FUSION_DESCRIPTIONS[descIndex],
    elements: [ingredient1, ingredient2, region1, region2]
  };
};

export const generateMusicFusion = (melody: string, lyrics: string, rhythm: string, harmony: string, structure: string): {
  name: string;
  description: string;
  elements: string[];
} => {
  const hash = hashCode(melody + lyrics + rhythm + harmony + structure);
  const nameIndex = hash % MUSIC_FUSION_NAMES.length;
  const descIndex = hash % MUSIC_FUSION_DESCRIPTIONS.length;
  return {
    name: MUSIC_FUSION_NAMES[nameIndex],
    description: MUSIC_FUSION_DESCRIPTIONS[descIndex],
    elements: [melody, lyrics, rhythm, harmony, structure]
  };
};

// ─── Constructive Fusion Naming System (Prompt 6) ───

const EVOCATIVE_WORDS: Record<string, string[]> = {
  'West Africa': ['fire', 'rhythm', 'savanna', 'gold', 'spirit'],
  'East Asia': ['silk', 'jade', 'harmony', 'moon', 'mist'],
  'South America': ['sun', 'earth', 'rain', 'mountain', 'ember'],
  'Mediterranean': ['olive', 'sea', 'stone', 'wind', 'salt'],
  'South Asia': ['spice', 'monsoon', 'lotus', 'flame', 'temple'],
  'North America': ['maple', 'prairie', 'smoke', 'cedar', 'iron'],
  'Oceania': ['coral', 'breeze', 'tide', 'star', 'leaf'],
};

const TEMPLATES_2 = [
  (a: string, b: string) => `${a} and ${b} Confluence`,
  (a: string, b: string) => `The ${a}-${b} Accord`,
  (a: string, b: string) => `${a} Meets ${b}`,
];

const TEMPLATES_3 = [
  (a: string, b: string, c: string) => `The ${a} of ${b} and ${c}`,
  (a: string, b: string, c: string) => `${a}, ${b} and ${c} Triad`,
];

const TEMPLATES_4PLUS = [
  (words: string[]) => `Chronicle of ${words.slice(0, -1).join(', ')} and the ${words[words.length - 1]} Accord`,
  (words: string[]) => `${words[0]} ${words[1]} ${words[2]} Convergence`,
];

function pickWord(region: string, seed: number): string {
  const words = EVOCATIVE_WORDS[region] || ['wonder', 'earth', 'soul'];
  return words[Math.abs(seed) % words.length];
}

export function buildFusionName(regions: string[], path: 'sweet' | 'savory', templateIndex = 0): string {
  const seed = hashCode(regions.join('-') + path + templateIndex);
  const words = regions.map((r, i) => pickWord(r, seed + i));
  const capitalized = words.map(w => w.charAt(0).toUpperCase() + w.slice(1));

  if (capitalized.length <= 1) return `${path === 'sweet' ? 'Sweet' : 'Savory'} ${capitalized[0] || 'Fusion'} Plate`;
  if (capitalized.length === 2) {
    const t = TEMPLATES_2[templateIndex % TEMPLATES_2.length];
    return t(capitalized[0], capitalized[1]);
  }
  if (capitalized.length === 3) {
    const t = TEMPLATES_3[templateIndex % TEMPLATES_3.length];
    return t(capitalized[0], capitalized[1], capitalized[2]);
  }
  const t = TEMPLATES_4PLUS[templateIndex % TEMPLATES_4PLUS.length];
  return t(capitalized);
}

export function buildFusionDescription(items: { category: string; item: string }[], path: 'sweet' | 'savory'): string {
  if (items.length === 0) return '';
  const prefix = path === 'sweet' ? 'A sweet confluence where' : 'A savory convergence where';
  const parts = items.map(i => `${i.item} (${i.category.toLowerCase()})`);
  if (parts.length === 1) return `${prefix} ${parts[0]} stands alone in quiet grandeur.`;
  if (parts.length === 2) return `${prefix} ${parts[0]} embraces ${parts[1]} in unexpected harmony.`;
  const last = parts.pop();
  return `${prefix} ${parts.join(', ')} and ${last} weave a tapestry of cross-continental flavor.`;
}

// Community fusion seed data
export interface CommunityFusion {
  id: string;
  type: 'culinary' | 'music';
  name: string;
  description: string;
  elements: string[];
  ratings: {
    ewww: number;
    risky: number;
    intriguing: number;
    inspired: number;
    revolutionary: number;
    ohOk?: number;
    growingOnMe?: number;
    thatsSomething?: number;
    heat?: number;
    absoluteHeat?: number;
  };
  forgeCount: number;
  createdAt: string;
}

export const SEED_COMMUNITY_FUSIONS: CommunityFusion[] = [
  { id: 'seed-1', type: 'culinary', name: 'Savannaborn Ramen', description: 'Jollof Rice Base meets Miso Paste in a harmonious collision where umami depth meets bold heat.', elements: ['Jollof Rice Base', 'Miso Paste', 'West Africa', 'East Asia'], ratings: { ewww: 2, risky: 8, intriguing: 45, inspired: 89, revolutionary: 234 }, forgeCount: 378, createdAt: '2026-02-15T10:30:00Z' },
  { id: 'seed-2', type: 'music', name: 'Rhythmic Dharma', description: 'Carnatic Raga melody over Afrobeat Polyrhythm creates hypnotic percussion beneath soaring lines.', elements: ['Carnatic Raga', 'Haiku Whisper', 'Afrobeat Polyrhythm', 'Jazz Voicing', 'Cyclic Loop'], ratings: { ohOk: 12, growingOnMe: 34, thatsSomething: 67, heat: 156, absoluteHeat: 289 }, forgeCount: 558, createdAt: '2026-02-20T14:22:00Z' },
  { id: 'seed-3', type: 'culinary', name: 'Mountain Meets Sea', description: 'Quinoa from South America embraces Nori Seaweed from East Asia in perfect textural harmony.', elements: ['Quinoa', 'Nori Seaweed', 'South America', 'East Asia'], ratings: { ewww: 5, risky: 23, intriguing: 78, inspired: 123, revolutionary: 87 }, forgeCount: 316, createdAt: '2026-02-18T09:15:00Z' },
  { id: 'seed-4', type: 'music', name: 'Desert Blues Pulse', description: 'Arabic Maqam meets New Orleans Secondline in unexpected rhythmic synchronicity.', elements: ['Arabic Maqam', 'Protest Chant', 'New Orleans Secondline', 'Gospel Choir', 'Call & Response'], ratings: { ohOk: 8, growingOnMe: 45, thatsSomething: 123, heat: 201, absoluteHeat: 145 }, forgeCount: 522, createdAt: '2026-02-12T16:40:00Z' },
  { id: 'seed-5', type: 'culinary', name: 'Spice Road Symphony', description: 'Harissa and Garam Masala unite in a flavor explosion that tells tales of ancient trade routes.', elements: ['Harissa', 'Garam Masala', 'Mediterranean', 'South Asia'], ratings: { ewww: 1, risky: 12, intriguing: 56, inspired: 167, revolutionary: 298 }, forgeCount: 534, createdAt: '2026-02-25T11:20:00Z' },
  { id: 'seed-6', type: 'music', name: 'Celtic Cumbia Wave', description: 'Celtic Lament fiddle dances with Cumbia Footstep rhythm in danceable fusion.', elements: ['Celtic Lament', 'Love Serenade', 'Cumbia Footstep', 'Bossa Nova Tension', 'Verse-Chorus-Bridge'], ratings: { ohOk: 23, growingOnMe: 67, thatsSomething: 134, heat: 178, absoluteHeat: 98 }, forgeCount: 500, createdAt: '2026-02-08T13:50:00Z' },
  { id: 'seed-7', type: 'culinary', name: 'Oceanic Earthen Pot', description: 'Manuka Honey and Palm Oil create sweet-savory magic in unexpected harmony.', elements: ['Manuka Honey', 'Palm Oil', 'Oceania', 'West Africa'], ratings: { ewww: 18, risky: 67, intriguing: 123, inspired: 89, revolutionary: 45 }, forgeCount: 342, createdAt: '2026-02-10T08:30:00Z' },
  { id: 'seed-8', type: 'music', name: 'Throat Singing Disco', description: 'Ancient vocal techniques reimagined through contemporary dance music lens.', elements: ['Nordic Folk', 'Sacred Mantra', 'Electronic Pulse', 'Throat Singing Layer', 'Cyclic Loop'], ratings: { ohOk: 34, growingOnMe: 89, thatsSomething: 156, heat: 123, absoluteHeat: 201 }, forgeCount: 603, createdAt: '2026-02-22T17:10:00Z' },
  { id: 'seed-9', type: 'culinary', name: 'Maple Miso Glazed', description: 'North American Maple Glaze meets East Asian Miso in sweet-umami perfection.', elements: ['Maple Glaze', 'Miso Paste', 'North America', 'East Asia'], ratings: { ewww: 3, risky: 15, intriguing: 89, inspired: 234, revolutionary: 178 }, forgeCount: 519, createdAt: '2026-02-14T12:45:00Z' },
  { id: 'seed-10', type: 'music', name: 'Griot Gospel', description: 'West African storytelling vocals blend with spiritual harmonies transcending language.', elements: ['West African Griot', 'Epic Oral History', 'Taiko Drive', 'Gospel Choir', 'Call & Response'], ratings: { ohOk: 5, growingOnMe: 23, thatsSomething: 78, heat: 234, absoluteHeat: 367 }, forgeCount: 707, createdAt: '2026-02-05T15:30:00Z' },
  { id: 'seed-11', type: 'culinary', name: 'Chimichurri Tahini Drizzle', description: 'South American herb sauce meets Mediterranean sesame cream in herbaceous bliss.', elements: ['Chimichurri', 'Tahini', 'South America', 'Mediterranean'], ratings: { ewww: 7, risky: 34, intriguing: 123, inspired: 145, revolutionary: 67 }, forgeCount: 376, createdAt: '2026-02-11T10:20:00Z' },
  { id: 'seed-12', type: 'music', name: 'Flamenco Funk', description: 'Passionate rhythmic footwork provides pulse for guitar that bends with blues authority.', elements: ['Blues Call', 'Street Poetry', 'Flamenco Compas', 'Jazz Voicing', 'Theme & Variations'], ratings: { ohOk: 12, growingOnMe: 45, thatsSomething: 167, heat: 289, absoluteHeat: 134 }, forgeCount: 647, createdAt: '2026-02-17T14:55:00Z' },
];