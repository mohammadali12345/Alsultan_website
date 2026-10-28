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

  /* Fragrance styles: label, the notes that define them, a profile prior
     (used before any note is chosen) and the stage lighting mood. */
  var STYLES = [
    { id: 'fresh-clean', label: 'Fresh & Clean', detail: 'Crisp · airy · effortless',
      notes: ['bergamot', 'lemon', 'mandarin', 'white-tea', 'green-tea', 'lemongrass', 'tangerine', 'lime', 'lavender'],
      profile: [3, 0, 0, 1, 1, 1], mood: { light: '#a9cfc2', tint: '#eef5f1', ink: '#2f5a4e' } },
    { id: 'sweet-addictive', label: 'Sweet & Addictive', detail: 'Warm · delicious · comforting',
      notes: ['strawberry', 'peach-blossom', 'rose', 'jasmine', 'amber', 'sandalwood'],
      profile: [0, 3, 2, 1, 1, 2], mood: { light: '#e7aa9c', tint: '#fbefeb', ink: '#7a3a2e' } },
    { id: 'dark-mysterious', label: 'Dark & Mysterious', detail: 'Deep · smoky · captivating',
      notes: ['black-musk', 'amber', 'sandalwood', 'cedarwood', 'rosewood', 'cinnamon'],
      profile: [0, 1, 3, 0, 3, 3], mood: { light: '#7b2a3a', tint: '#efe5e4', ink: '#4d1723' } },
    { id: 'warm-seductive', label: 'Warm & Seductive', detail: 'Amber · spice · sensual woods',
      notes: ['amber', 'cinnamon', 'sandalwood', 'rose', 'jasmine', 'black-musk', 'ginger'],
      profile: [0, 2, 3, 1, 2, 3], mood: { light: '#d7a24a', tint: '#f8eedb', ink: '#6b4710' } },
    { id: 'floral-elegant', label: 'Floral & Elegant', detail: 'Soft florals · graceful · polished',
      notes: ['rose', 'jasmine', 'orange-blossom', 'ylang-ylang', 'lotus-blossom', 'cherry-blossom', 'geranium', 'peach-blossom'],
      profile: [1, 1, 0, 3, 0, 2], mood: { light: '#e3a9b9', tint: '#fbeff2', ink: '#7a2f45' } },
    { id: 'fruity-playful', label: 'Fruity & Playful', detail: 'Juicy · bright · energetic',
      notes: ['strawberry', 'blackcurrant', 'peach-blossom', 'mandarin', 'orange', 'lemon', 'tangerine'],
      profile: [2, 3, 0, 1, 0, 1], mood: { light: '#f0ad7e', tint: '#fcf0e6', ink: '#7c3f14' } },
    { id: 'woody-refined', label: 'Woody & Refined', detail: 'Dry woods · smooth · sophisticated',
      notes: ['sandalwood', 'cedarwood', 'rosewood', 'amber', 'black-musk', 'geranium'],
      profile: [0, 0, 2, 0, 3, 2], mood: { light: '#a8825e', tint: '#f3ece4', ink: '#553a22' } },
    { id: 'musky-intimate', label: 'Musky & Intimate', detail: 'Clean musk · powder · skin-like',
      notes: ['musk', 'black-musk', 'sandalwood', 'rose', 'jasmine', 'white-tea'],
      profile: [1, 1, 2, 1, 1, 1], mood: { light: '#d6bfa6', tint: '#f7f1ea', ink: '#5d4632' } }
  ];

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
    pairings: PAIRINGS
  };
})();
