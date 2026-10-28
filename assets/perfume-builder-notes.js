/**
 * Al Sultan — Perfume Builder · NOTE METADATA (reviewable data layer)
 *
 * Everything the recommendation engine and the personality chart know lives here.
 * No stock, price or supplier data: availability is decided by Al Sultan, not this file.
 * The internal supplier catalogue is kept out of the storefront
 * (see docs/perfume-builder/raw-inventory.json).
 *
 * How to add a note: docs/perfume-builder/README.md → "Adding a note".
 *
 * profile: [fresh, sweet, warm, floral, woody, strength], each 0–3.
 * These are editorial descriptions of how each note reads, for customer guidance only.
 * They are not a formulation, and Al Sultan's perfumer should review them.
 */
(function () {
  'use strict';

  var FAMILIES = {
    citrus: 'Citrus',
    fruity: 'Fruity',
    tea: 'Tea',
    aromatic: 'Aromatic',
    floral: 'Floral',
    'white-floral': 'White floral',
    spice: 'Spice',
    woody: 'Woody',
    musk: 'Musk',
    amber: 'Amber'
  };

  /* Family harmony (fragrance-wheel neighbours). 2 = classic pairing, 1 = works well.
     Read symmetrically: the engine uses max(a→b, b→a). Missing = neutral. */
  var FAMILY_HARMONY = {
    citrus: { aromatic: 2, tea: 2, woody: 2, floral: 2, musk: 1, spice: 1, fruity: 1 },
    fruity: { floral: 2, 'white-floral': 2, musk: 2, amber: 1 },
    tea: { musk: 2, floral: 2, woody: 1, aromatic: 1 },
    aromatic: { woody: 2, musk: 1 },
    floral: { musk: 2, woody: 2, 'white-floral': 1, amber: 1 },
    'white-floral': { amber: 2, musk: 2, woody: 2 },
    spice: { amber: 2, woody: 2, 'white-floral': 1 },
    woody: { amber: 2, musk: 2 },
    musk: { amber: 1 },
    amber: {}
  };

  /* tier: top (opening) · heart (character) · base (dry-down) */
  var NOTES = [
    { id: 'bergamot', label: 'Bergamot', detail: 'Bright · citrus · sparkling', tier: 'top', family: 'citrus', profile: [3, 1, 0, 1, 0, 1], sourceInventoryIds: ['inv-01'] },
    { id: 'blackcurrant', label: 'Blackcurrant', detail: 'Juicy · tart · vivid', tier: 'top', family: 'fruity', profile: [2, 2, 0, 0, 0, 2], sourceInventoryIds: ['inv-02'] },
    { id: 'lemon', label: 'Lemon', detail: 'Zesty · clean · radiant', tier: 'top', family: 'citrus', profile: [3, 0, 0, 0, 0, 1], sourceInventoryIds: ['inv-03'] },
    { id: 'peach-blossom', label: 'Peach Blossom', detail: 'Soft · fruity · delicate', tier: 'heart', family: 'fruity', profile: [1, 3, 0, 2, 0, 1], sourceInventoryIds: ['inv-04'] },
    { id: 'rose', label: 'Rose', detail: 'Floral · elegant · romantic', tier: 'heart', family: 'floral', profile: [1, 1, 1, 3, 0, 2], sourceInventoryIds: ['inv-05', 'inv-37'] },
    { id: 'white-tea', label: 'White Tea', detail: 'Clean · delicate · airy', tier: 'heart', family: 'tea', profile: [3, 0, 0, 1, 0, 0], sourceInventoryIds: ['inv-06'] },
    { id: 'mandarin', label: 'Mandarin', detail: 'Sweet · citrus · sunny', tier: 'top', family: 'citrus', profile: [3, 2, 0, 0, 0, 1], sourceInventoryIds: ['inv-07'] },
    { id: 'lotus-blossom', label: 'Lotus Blossom', detail: 'Aquatic · soft · serene', tier: 'heart', family: 'floral', profile: [2, 1, 0, 2, 0, 1], sourceInventoryIds: ['inv-08'] },
    { id: 'rosewood', label: 'Rosewood', detail: 'Warm · woody · polished', tier: 'base', family: 'woody', profile: [0, 1, 1, 1, 3, 2], sourceInventoryIds: ['inv-09'] },
    { id: 'geranium', label: 'Geranium', detail: 'Green · rosy · crisp', tier: 'heart', family: 'aromatic', profile: [2, 0, 0, 2, 1, 1], sourceInventoryIds: ['inv-10'] },
    { id: 'ylang-ylang', label: 'Ylang Ylang', detail: 'Creamy · exotic · floral', tier: 'heart', family: 'white-floral', profile: [0, 2, 1, 3, 0, 3], sourceInventoryIds: ['inv-11'] },
    { id: 'green-tea', label: 'Green Tea', detail: 'Fresh · leafy · calming', tier: 'heart', family: 'tea', profile: [3, 0, 0, 0, 1, 1], sourceInventoryIds: ['inv-12'] },
    { id: 'orange', label: 'Orange', detail: 'Bright · juicy · cheerful', tier: 'top', family: 'citrus', profile: [3, 2, 0, 0, 0, 1], sourceInventoryIds: ['inv-13'] },
    { id: 'ginger', label: 'Ginger', detail: 'Spicy · warm · lively', tier: 'heart', family: 'spice', profile: [2, 0, 2, 0, 1, 2], sourceInventoryIds: ['inv-14'] },
    { id: 'cinnamon', label: 'Cinnamon', detail: 'Warm · spicy · inviting', tier: 'heart', family: 'spice', profile: [0, 2, 3, 0, 1, 3], sourceInventoryIds: ['inv-15'] },
    { id: 'orange-blossom', label: 'Orange Blossom', detail: 'Honeyed · floral · luminous', tier: 'heart', family: 'white-floral', profile: [1, 2, 0, 3, 0, 2], sourceInventoryIds: ['inv-16'] },
    { id: 'cherry-blossom', label: 'Cherry Blossom', detail: 'Soft · airy · romantic', tier: 'heart', family: 'floral', profile: [1, 2, 0, 3, 0, 1], sourceInventoryIds: ['inv-17'] },
    { id: 'black-musk', label: 'Black Musk', detail: 'Deep · smooth · sensual', tier: 'base', family: 'musk', profile: [0, 1, 2, 0, 1, 3], sourceInventoryIds: ['inv-18'] },
    { id: 'sandalwood', label: 'Sandalwood', detail: 'Creamy · woody · warm', tier: 'base', family: 'woody', profile: [0, 1, 2, 0, 3, 2], sourceInventoryIds: ['inv-19', 'inv-49'] },
    { id: 'musk', label: 'Musk', detail: 'Clean · soft · skin-like', tier: 'base', family: 'musk', profile: [1, 1, 1, 0, 0, 1], sourceInventoryIds: ['inv-20'] },
    { id: 'amber', label: 'Amber', detail: 'Warm · rich · enveloping', tier: 'base', family: 'amber', profile: [0, 2, 3, 0, 1, 3], sourceInventoryIds: ['inv-21'] },
    { id: 'strawberry', label: 'Strawberry', detail: 'Sweet · ripe · playful', tier: 'heart', family: 'fruity', profile: [1, 3, 0, 0, 0, 2], sourceInventoryIds: ['inv-22'] },
    { id: 'jasmine', label: 'Jasmine', detail: 'Lush · floral · intoxicating', tier: 'heart', family: 'white-floral', profile: [0, 1, 1, 3, 0, 3], sourceInventoryIds: ['inv-23'] },
    { id: 'lavender', label: 'Lavender', detail: 'Herbal · calm · fresh', tier: 'heart', family: 'aromatic', profile: [2, 0, 0, 1, 1, 1], sourceInventoryIds: ['inv-25'] },
    { id: 'lemongrass', label: 'Lemongrass', detail: 'Green · citrus · bright', tier: 'top', family: 'citrus', profile: [3, 0, 0, 0, 1, 1], sourceInventoryIds: ['inv-27'] },
    { id: 'tangerine', label: 'Tangerine', detail: 'Juicy · citrus · lively', tier: 'top', family: 'citrus', profile: [3, 2, 0, 0, 0, 1], sourceInventoryIds: ['inv-28'] },
    { id: 'chamomile', label: 'Chamomile', detail: 'Soft · herbal · soothing', tier: 'heart', family: 'aromatic', profile: [1, 1, 1, 1, 0, 0], sourceInventoryIds: ['inv-30'] },
    { id: 'lime', label: 'Lime', detail: 'Sharp · citrus · sparkling', tier: 'top', family: 'citrus', profile: [3, 0, 0, 0, 0, 1], sourceInventoryIds: ['inv-31'] },
    { id: 'cedarwood', label: 'Cedarwood', detail: 'Dry · woody · refined', tier: 'base', family: 'woody', profile: [0, 0, 1, 0, 3, 2], sourceInventoryIds: ['inv-33'] }
  ];

  /* Fragrance personalities.
     short/word/story: plain customer wording. notes: the notes that define the style.
     profile: prior used before any note is chosen. mood: page tint and text ink.
     scene: colours for the bottle scene (wall, light, liquid). The liquid colour is illustrative. */
  var STYLES = [
    { id: 'fresh-clean', label: 'Fresh & Clean', short: 'Fresh', word: 'Airy', detail: 'Crisp · airy · effortless',
      story: 'Bright citrus and clean tea. Light, crisp and easy to wear every day.',
      notes: ['bergamot', 'lemon', 'mandarin', 'white-tea', 'green-tea', 'lemongrass', 'tangerine', 'lime', 'lavender'],
      profile: [3, 0, 0, 1, 1, 1], mood: { light: '#a9cfc2', tint: '#f3f6f2', ink: '#2f5a4e' },
      scene: { wall: '#eef0ea', wallDeep: '#d3d8cf', light: '#fffbe8', liquid: '#ecd48a', liquidDeep: '#b8963f', liquidGlow: '#fff1bf', accent: '#bcd9c9', liquidAlpha: 0.55, beam: 0.7 } },
    { id: 'sweet-addictive', label: 'Sweet & Addictive', short: 'Sweet', word: 'Comforting', detail: 'Warm · delicious · comforting',
      story: 'Ripe fruit, soft petals and warm amber. Cosy, delicious and hard to forget.',
      notes: ['strawberry', 'peach-blossom', 'rose', 'jasmine', 'amber', 'sandalwood'],
      profile: [0, 3, 2, 1, 1, 2], mood: { light: '#e7aa9c', tint: '#fbf1ee', ink: '#7a3a2e' },
      scene: { wall: '#f1ddd3', wallDeep: '#cfa996', light: '#ffd9b8', liquid: '#d98a4a', liquidDeep: '#8a4518', liquidGlow: '#ffc58f', accent: '#e7aa9c', liquidAlpha: 0.88, beam: 0.65 } },
    { id: 'dark-mysterious', label: 'Dark & Mysterious', short: 'Dark', word: 'Mysterious', detail: 'Deep · smoky · captivating',
      story: 'Deep musk, dark woods and amber. Intriguing and unforgettable after dark.',
      notes: ['black-musk', 'amber', 'sandalwood', 'cedarwood', 'rosewood', 'cinnamon'],
      profile: [0, 1, 3, 0, 3, 3], mood: { light: '#7b2a3a', tint: '#f3ecea', ink: '#4d1723' },
      scene: { wall: '#2b1a1d', wallDeep: '#100709', light: '#c98a4b', liquid: '#7e2f0e', liquidDeep: '#2e0d03', liquidGlow: '#e08a3c', accent: '#7b2a3a', liquidAlpha: 0.95, beam: 0.7 } },
    { id: 'warm-seductive', label: 'Warm & Seductive', short: 'Warm', word: 'Sensual', detail: 'Amber · spice · sensual woods',
      story: 'Glowing amber, soft spice and sensual woods. Rich, warm and magnetic.',
      notes: ['amber', 'cinnamon', 'sandalwood', 'rose', 'jasmine', 'black-musk', 'ginger'],
      profile: [0, 2, 3, 1, 2, 3], mood: { light: '#d7a24a', tint: '#f9f1e3', ink: '#6b4710' },
      scene: { wall: '#5b1f29', wallDeep: '#2a0c12', light: '#f2b95e', liquid: '#b65d12', liquidDeep: '#5c1f06', liquidGlow: '#ffb547', accent: '#c8952a', liquidAlpha: 0.94, beam: 0.85 } },
    { id: 'floral-elegant', label: 'Floral & Elegant', short: 'Floral', word: 'Elegant', detail: 'Soft florals · graceful · polished',
      story: 'Rose, jasmine and delicate blossoms. Graceful, romantic and refined.',
      notes: ['rose', 'jasmine', 'orange-blossom', 'ylang-ylang', 'lotus-blossom', 'cherry-blossom', 'geranium', 'peach-blossom'],
      profile: [1, 1, 0, 3, 0, 2], mood: { light: '#e3a9b9', tint: '#fbf2f3', ink: '#7a2f45' },
      scene: { wall: '#f3e3df', wallDeep: '#d9bdb7', light: '#ffe4dc', liquid: '#e8b48a', liquidDeep: '#a86a46', liquidGlow: '#ffdcb8', accent: '#e7aebb', liquidAlpha: 0.78, beam: 0.6 } },
    { id: 'fruity-playful', label: 'Fruity & Playful', short: 'Fruity', word: 'Playful', detail: 'Juicy · bright · energetic',
      story: 'Juicy berries and sunny citrus. Bright, cheerful and full of energy.',
      notes: ['strawberry', 'blackcurrant', 'peach-blossom', 'mandarin', 'orange', 'lemon', 'tangerine'],
      profile: [2, 3, 0, 1, 0, 1], mood: { light: '#f0ad7e', tint: '#fcf3ea', ink: '#7c3f14' },
      scene: { wall: '#f6e6d6', wallDeep: '#dcbc9c', light: '#ffe2b0', liquid: '#efa35a', liquidDeep: '#a85a1c', liquidGlow: '#ffd08a', accent: '#f0ad7e', liquidAlpha: 0.82, beam: 0.7 } },
    { id: 'woody-refined', label: 'Woody & Refined', short: 'Woody', word: 'Refined', detail: 'Dry woods · smooth · sophisticated',
      story: 'Smooth sandalwood, dry cedar and warm amber. Quiet, refined confidence.',
      notes: ['sandalwood', 'cedarwood', 'rosewood', 'amber', 'black-musk', 'geranium'],
      profile: [0, 0, 2, 0, 3, 2], mood: { light: '#a8825e', tint: '#f5efe8', ink: '#553a22' },
      scene: { wall: '#4a3426', wallDeep: '#22160f', light: '#f0b264', liquid: '#a5520f', liquidDeep: '#4a1d04', liquidGlow: '#f6a744', accent: '#d58a3a', liquidAlpha: 0.92, beam: 0.85 } },
    { id: 'musky-intimate', label: 'Musky & Intimate', short: 'Musky', word: 'Intimate', detail: 'Clean musk · powder · skin-like',
      story: 'Soft musk and creamy woods. Close and comforting, like your own skin, only better.',
      notes: ['musk', 'black-musk', 'sandalwood', 'rose', 'jasmine', 'white-tea'],
      profile: [1, 1, 2, 1, 1, 1], mood: { light: '#d6bfa6', tint: '#f8f3ed', ink: '#5d4632' },
      scene: { wall: '#ece2d6', wallDeep: '#c9b5a0', light: '#ffe8cc', liquid: '#e2c08f', liquidDeep: '#9c7448', liquidGlow: '#fff0d4', accent: '#d6bfa6', liquidAlpha: 0.72, beam: 0.6 } }
  ];

  /* Neutral scene before a style is chosen */
  var DEFAULT_SCENE = { wall: '#ece4d8', wallDeep: '#cdbfae', light: '#ffe2a8', liquid: '#c27a26', liquidDeep: '#6e3a0e', liquidGlow: '#ffcb6b', accent: '#c8952a', liquidAlpha: 0.9, beam: 0.6 };

  /* Family colour (light accent when a note is added) and a plain-language label */
  var FAMILY_TONES = {
    citrus: { tone: '#f2d36b', plain: 'Fresh citrus' },
    fruity: { tone: '#f09a7a', plain: 'Juicy fruit' },
    tea: { tone: '#b9d3a8', plain: 'Clean tea' },
    aromatic: { tone: '#a9c4b0', plain: 'Fresh herbs' },
    floral: { tone: '#efb3c2', plain: 'Soft flowers' },
    'white-floral': { tone: '#f6e0b8', plain: 'Rich blossoms' },
    spice: { tone: '#e0894a', plain: 'Warm spice' },
    woody: { tone: '#c48a52', plain: 'Smooth woods' },
    musk: { tone: '#dcc6b0', plain: 'Soft musk' },
    amber: { tone: '#e3a03c', plain: 'Glowing amber' }
  };

  /* Recipient: a small tie-breaker only (+0.5). It is never enough on its own to recommend
     a note and is never shown as a reason. Unisex has no effect. */
  var RECIPIENT_AFFINITY = {
    her: ['floral', 'white-floral', 'fruity'],
    him: ['woody', 'aromatic', 'spice'],
    unisex: []
  };

  /* Direct note-to-note pairings (classic accords). Opening → heart, heart → base. */
  var PAIRINGS = {
    bergamot: ['jasmine', 'lavender', 'rose', 'geranium', 'white-tea', 'green-tea', 'chamomile', 'ginger'],
    lemon: ['lavender', 'chamomile', 'white-tea', 'green-tea', 'ginger', 'rose', 'jasmine'],
    lime: ['ginger', 'lavender', 'jasmine', 'chamomile', 'ylang-ylang'],
    mandarin: ['orange-blossom', 'rose', 'ylang-ylang', 'jasmine', 'cinnamon', 'peach-blossom'],
    orange: ['jasmine', 'orange-blossom', 'ylang-ylang', 'cinnamon', 'peach-blossom', 'rose'],
    lemongrass: ['geranium', 'lavender', 'chamomile', 'ginger', 'white-tea', 'green-tea'],
    tangerine: ['orange-blossom', 'ylang-ylang', 'jasmine', 'peach-blossom', 'rose'],
    blackcurrant: ['rose', 'jasmine', 'peach-blossom', 'cherry-blossom', 'lavender', 'ylang-ylang'],
    jasmine: ['sandalwood', 'musk', 'amber', 'rosewood'],
    rose: ['sandalwood', 'musk', 'amber', 'rosewood'],
    lavender: ['cedarwood', 'sandalwood', 'musk'],
    'ylang-ylang': ['sandalwood', 'amber', 'black-musk'],
    'orange-blossom': ['musk', 'sandalwood', 'amber'],
    geranium: ['cedarwood', 'sandalwood', 'rosewood'],
    chamomile: ['sandalwood', 'musk'],
    'white-tea': ['musk', 'sandalwood'],
    'green-tea': ['sandalwood', 'cedarwood', 'musk'],
    ginger: ['amber', 'sandalwood', 'cedarwood', 'black-musk'],
    cinnamon: ['amber', 'sandalwood', 'black-musk'],
    'cherry-blossom': ['musk', 'sandalwood', 'amber'],
    'lotus-blossom': ['musk', 'sandalwood'],
    'peach-blossom': ['musk', 'sandalwood', 'amber'],
    strawberry: ['sandalwood', 'musk', 'amber']
  };

  window.AlSultanPerfumeNotes = {
    version: '2026-10-28',
    dimensions: ['fresh', 'sweet', 'warm', 'floral', 'woody', 'strength'],
    families: FAMILIES,
    familyHarmony: FAMILY_HARMONY,
    notes: NOTES,
    styles: STYLES,
    defaultScene: DEFAULT_SCENE,
    familyTones: FAMILY_TONES,
    recipientAffinity: RECIPIENT_AFFINITY,
    pairings: PAIRINGS
  };
})();
