/**
 * Al Sultan — Perfume Builder (Phase 2 UX)
 * Modules: RAW INVENTORY · CUSTOMER NOTES · STYLE RECOMMENDATIONS ·
 *          STATE · VALIDATION · UI · NAVIGATION · SHOPIFY HOOKS
 *
 * Collects a customer scent *profile* — not a finished chemical formula.
 * Phase 3: wire createPerfume() to cart/product APIs. Do not invent pricing here.
 */
(function () {
  'use strict';

  var MOTION_EXIT_MS = 180;
  var MOTION_ENTER_MS = 280;

  /* ============================================================
     RAW INVENTORY — supplier Single Note catalogue (internal)
     ============================================================ */
  var RAW_INVENTORY = [
    { id: 'inv-01', supplierNumber: 'FR1155698', supplierName: 'BERGAMOT', normalizedName: 'Bergamot', type: 'essential-oil', availability: 'available', tags: ['citrus', 'top'], customerFacing: true },
    { id: 'inv-02', supplierNumber: 'FR1155699', supplierName: 'BLACKCURRANT', normalizedName: 'Blackcurrant', type: 'essential-oil', availability: 'available', tags: ['fruity', 'top'], customerFacing: true },
    { id: 'inv-03', supplierNumber: 'FR1155700', supplierName: 'LEMON', normalizedName: 'Lemon', type: 'essential-oil', availability: 'available', tags: ['citrus', 'top'], customerFacing: true },
    { id: 'inv-04', supplierNumber: 'FR1155701', supplierName: 'PEACH BLOSSOM', normalizedName: 'Peach Blossom', type: 'essential-oil', availability: 'available', tags: ['floral', 'fruity'], customerFacing: true },
    { id: 'inv-05', supplierNumber: 'FR1155703', supplierName: 'ROSE WARDIA', normalizedName: 'Rose Wardia', type: 'essential-oil', availability: 'available', tags: ['floral', 'rose'], customerFacing: true },
    { id: 'inv-06', supplierNumber: 'FR1155704', supplierName: 'WHITE TEA', normalizedName: 'White Tea', type: 'essential-oil', availability: 'available', tags: ['fresh', 'tea'], customerFacing: true },
    { id: 'inv-07', supplierNumber: 'FR1155705', supplierName: 'MANDARINE', normalizedName: 'Mandarin', type: 'essential-oil', availability: 'available', tags: ['citrus', 'top'], customerFacing: true },
    { id: 'inv-08', supplierNumber: 'FR1155706', supplierName: 'LOTUS BLOSSOM', normalizedName: 'Lotus Blossom', type: 'essential-oil', availability: 'available', tags: ['floral'], customerFacing: true },
    { id: 'inv-09', supplierNumber: 'FR-20940', supplierName: 'ROSEWOOD', normalizedName: 'Rosewood', type: 'essential-oil', availability: 'available', tags: ['woody'], customerFacing: true },
    { id: 'inv-10', supplierNumber: 'FR1156258', supplierName: 'GERANIUM', normalizedName: 'Geranium', type: 'essential-oil', availability: 'available', tags: ['floral', 'green'], customerFacing: true },
    { id: 'inv-11', supplierNumber: 'ES-386', supplierName: 'YLANG YLANG', normalizedName: 'Ylang Ylang', type: 'essential-oil', availability: 'available', tags: ['floral'], customerFacing: true },
    { id: 'inv-12', supplierNumber: 'FR1156259', supplierName: 'GREEN TEA', normalizedName: 'Green Tea', type: 'essential-oil', availability: 'available', tags: ['fresh', 'tea'], customerFacing: true },
    { id: 'inv-13', supplierNumber: 'FR-3456', supplierName: 'ORANGE', normalizedName: 'Orange', type: 'essential-oil', availability: 'available', tags: ['citrus', 'top'], customerFacing: true },
    { id: 'inv-14', supplierNumber: 'FR1156260', supplierName: 'GINGER', normalizedName: 'Ginger', type: 'essential-oil', availability: 'available', tags: ['spice'], customerFacing: true },
    { id: 'inv-15', supplierNumber: 'FR1156261', supplierName: 'CINNAMON', normalizedName: 'Cinnamon', type: 'essential-oil', availability: 'available', tags: ['spice', 'warm'], customerFacing: true },
    { id: 'inv-16', supplierNumber: 'FR1156262', supplierName: 'ORANGE BLOSSOM', normalizedName: 'Orange Blossom', type: 'essential-oil', availability: 'available', tags: ['floral'], customerFacing: true },
    { id: 'inv-17', supplierNumber: 'FR1156263', supplierName: 'CHERRY BLOSSOM', normalizedName: 'Cherry Blossom', type: 'essential-oil', availability: 'available', tags: ['floral'], customerFacing: true },
    { id: 'inv-18', supplierNumber: 'FR1156264', supplierName: 'BLACK MUSK', normalizedName: 'Black Musk', type: 'base', availability: 'available', tags: ['musk', 'base'], customerFacing: true },
    { id: 'inv-19', supplierNumber: 'FR1156265', supplierName: 'SANDALWOOD BASE', normalizedName: 'Sandalwood Base', type: 'base', availability: 'available', tags: ['woody', 'base'], customerFacing: true },
    { id: 'inv-20', supplierNumber: 'FR1156266', supplierName: 'MUSK BASE', normalizedName: 'Musk Base', type: 'base', availability: 'available', tags: ['musk', 'base'], customerFacing: true },
    { id: 'inv-21', supplierNumber: 'FR1156267', supplierName: 'AMBER BASE', normalizedName: 'Amber Base', type: 'base', availability: 'available', tags: ['amber', 'base'], customerFacing: true },
    { id: 'inv-22', supplierNumber: 'FR1156268', supplierName: 'FRAISE (STRAWBERRY)', normalizedName: 'Strawberry', type: 'essential-oil', availability: 'available', tags: ['fruity'], customerFacing: true },
    { id: 'inv-23', supplierNumber: 'ES-397', supplierName: 'JASMINE BL', normalizedName: 'Jasmine', type: 'essential-oil', availability: 'available', tags: ['floral'], customerFacing: true },
    { id: 'inv-24', supplierNumber: 'R00532', supplierName: 'ISO E SUPER', normalizedName: 'Iso E Super', type: 'aroma-chemical', availability: 'available', tags: ['woody', 'internal'], customerFacing: false },
    { id: 'inv-25', supplierNumber: 'ES-267', supplierName: 'LAVENDER OIL REC', normalizedName: 'Lavender', type: 'essential-oil', availability: 'available', tags: ['fresh', 'aromatic'], customerFacing: true },
    { id: 'inv-26', supplierNumber: 'FR 3003', supplierName: 'DPM', normalizedName: 'DPM', type: 'solvent', availability: 'available', tags: ['solvent', 'internal'], customerFacing: false },
    { id: 'inv-27', supplierNumber: '', supplierName: 'LEMON GRASSE', normalizedName: 'Lemongrass', type: 'essential-oil', availability: 'available', tags: ['citrus', 'green'], customerFacing: true },
    { id: 'inv-28', supplierNumber: '', supplierName: 'TANGERINE', normalizedName: 'Tangerine', type: 'essential-oil', availability: 'available', tags: ['citrus', 'top'], customerFacing: true },
    { id: 'inv-29', supplierNumber: '', supplierName: 'HEDIONE', normalizedName: 'Hedione', type: 'aroma-chemical', availability: 'available', tags: ['floral', 'internal'], customerFacing: false },
    { id: 'inv-30', supplierNumber: '', supplierName: 'CHAMOMILE', normalizedName: 'Chamomile', type: 'essential-oil', availability: 'available', tags: ['floral', 'soft'], customerFacing: true },
    { id: 'inv-31', supplierNumber: '', supplierName: 'LIME ESS. OIL REC', normalizedName: 'Lime', type: 'essential-oil', availability: 'available', tags: ['citrus', 'top'], customerFacing: true },
    { id: 'inv-32', supplierNumber: '', supplierName: 'CALONE', normalizedName: 'Calone', type: 'aroma-chemical', availability: 'available', tags: ['aquatic', 'internal'], customerFacing: false },
    { id: 'inv-33', supplierNumber: '', supplierName: 'CEDARWOOD OIL REC', normalizedName: 'Cedarwood', type: 'essential-oil', availability: 'available', tags: ['woody'], customerFacing: true },
    { id: 'inv-34', supplierNumber: '', supplierName: 'GALAXOLIDE', normalizedName: 'Galaxolide', type: 'aroma-chemical', availability: 'available', tags: ['musk', 'internal'], customerFacing: false },
    { id: 'inv-35', supplierNumber: '', supplierName: 'ETHYL VANILLIN', normalizedName: 'Ethyl Vanillin', type: 'aroma-chemical', availability: 'available', tags: ['gourmand', 'internal'], customerFacing: false },
    { id: 'inv-36', supplierNumber: '', supplierName: 'ALPHA DAMASCONE', normalizedName: 'Alpha Damascone', type: 'aroma-chemical', availability: 'available', tags: ['fruity', 'internal'], customerFacing: false },
    { id: 'inv-37', supplierNumber: '', supplierName: 'ROSE OIL', normalizedName: 'Rose Oil', type: 'essential-oil', availability: 'available', tags: ['floral', 'rose'], customerFacing: true },
    { id: 'inv-38', supplierNumber: '', supplierName: 'AMBROXAN', normalizedName: 'Ambroxan', type: 'aroma-chemical', availability: 'available', tags: ['amber', 'internal'], customerFacing: false },
    { id: 'inv-39', supplierNumber: '', supplierName: 'CADE OIL BL', normalizedName: 'Cade Oil', type: 'essential-oil', availability: 'available', tags: ['smoky', 'internal'], customerFacing: false },
    { id: 'inv-40', supplierNumber: '', supplierName: 'CASHMERAN', normalizedName: 'Cashmeran', type: 'aroma-chemical', availability: 'available', tags: ['musky', 'internal'], customerFacing: false },
    { id: 'inv-41', supplierNumber: '', supplierName: 'CALONE 10%', normalizedName: 'Calone 10%', type: 'aroma-chemical', availability: 'available', tags: ['aquatic', 'internal'], customerFacing: false },
    { id: 'inv-42', supplierNumber: '', supplierName: 'CEDRAMBER', normalizedName: 'Cedramber', type: 'aroma-chemical', availability: 'available', tags: ['woody', 'internal'], customerFacing: false },
    { id: 'inv-43', supplierNumber: '', supplierName: 'COUMARIN', normalizedName: 'Coumarin', type: 'aroma-chemical', availability: 'available', tags: ['gourmand', 'internal'], customerFacing: false },
    { id: 'inv-44', supplierNumber: '', supplierName: 'ETHYL MALTOL', normalizedName: 'Ethyl Maltol', type: 'aroma-chemical', availability: 'available', tags: ['gourmand', 'internal'], customerFacing: false },
    { id: 'inv-45', supplierNumber: '', supplierName: 'HABANOLIDE FIRMENICH', normalizedName: 'Habanolide', type: 'aroma-chemical', availability: 'available', tags: ['musk', 'internal'], customerFacing: false },
    { id: 'inv-46', supplierNumber: '', supplierName: 'DI HYDRO MYRCENOL DHM', normalizedName: 'Dihydro Myrcenol', type: 'aroma-chemical', availability: 'available', tags: ['fresh', 'internal'], customerFacing: false },
    { id: 'inv-47', supplierNumber: '', supplierName: 'HELVETOLIDE', normalizedName: 'Helvetolide', type: 'aroma-chemical', availability: 'available', tags: ['musk', 'internal'], customerFacing: false },
    { id: 'inv-48', supplierNumber: '', supplierName: 'NORLIMBANOL', normalizedName: 'Norlimbanol', type: 'aroma-chemical', availability: 'available', tags: ['woody', 'internal'], customerFacing: false },
    { id: 'inv-49', supplierNumber: '', supplierName: 'SANTAL OIL R', normalizedName: 'Santal Oil', type: 'essential-oil', availability: 'available', tags: ['woody', 'sandalwood'], customerFacing: true }
  ];

  /* ============================================================
     CUSTOMER NOTES — friendly catalogue (no supplier codes)
     ============================================================ */
  var CUSTOMER_NOTES = [
    { id: 'bergamot', label: 'Bergamot', detail: 'Bright · citrus · sparkling', sourceInventoryIds: ['inv-01'] },
    { id: 'blackcurrant', label: 'Blackcurrant', detail: 'Juicy · tart · vivid', sourceInventoryIds: ['inv-02'] },
    { id: 'lemon', label: 'Lemon', detail: 'Zesty · clean · radiant', sourceInventoryIds: ['inv-03'] },
    { id: 'peach-blossom', label: 'Peach Blossom', detail: 'Soft · fruity · delicate', sourceInventoryIds: ['inv-04'] },
    { id: 'rose', label: 'Rose', detail: 'Floral · elegant · romantic', sourceInventoryIds: ['inv-05', 'inv-37'] },
    { id: 'white-tea', label: 'White Tea', detail: 'Clean · delicate · airy', sourceInventoryIds: ['inv-06'] },
    { id: 'mandarin', label: 'Mandarin', detail: 'Sweet · citrus · sunny', sourceInventoryIds: ['inv-07'] },
    { id: 'lotus-blossom', label: 'Lotus Blossom', detail: 'Aquatic · soft · serene', sourceInventoryIds: ['inv-08'] },
    { id: 'rosewood', label: 'Rosewood', detail: 'Warm · woody · polished', sourceInventoryIds: ['inv-09'] },
    { id: 'geranium', label: 'Geranium', detail: 'Green · rosy · crisp', sourceInventoryIds: ['inv-10'] },
    { id: 'ylang-ylang', label: 'Ylang Ylang', detail: 'Creamy · exotic · floral', sourceInventoryIds: ['inv-11'] },
    { id: 'green-tea', label: 'Green Tea', detail: 'Fresh · leafy · calming', sourceInventoryIds: ['inv-12'] },
    { id: 'orange', label: 'Orange', detail: 'Bright · juicy · cheerful', sourceInventoryIds: ['inv-13'] },
    { id: 'ginger', label: 'Ginger', detail: 'Spicy · warm · lively', sourceInventoryIds: ['inv-14'] },
    { id: 'cinnamon', label: 'Cinnamon', detail: 'Warm · spicy · inviting', sourceInventoryIds: ['inv-15'] },
    { id: 'orange-blossom', label: 'Orange Blossom', detail: 'Honeyed · floral · luminous', sourceInventoryIds: ['inv-16'] },
    { id: 'cherry-blossom', label: 'Cherry Blossom', detail: 'Soft · airy · romantic', sourceInventoryIds: ['inv-17'] },
    { id: 'black-musk', label: 'Black Musk', detail: 'Deep · smooth · sensual', sourceInventoryIds: ['inv-18'] },
    { id: 'sandalwood', label: 'Sandalwood', detail: 'Creamy · woody · warm', sourceInventoryIds: ['inv-19', 'inv-49'] },
    { id: 'musk', label: 'Musk', detail: 'Clean · soft · skin-like', sourceInventoryIds: ['inv-20'] },
    { id: 'amber', label: 'Amber', detail: 'Warm · rich · enveloping', sourceInventoryIds: ['inv-21'] },
    { id: 'strawberry', label: 'Strawberry', detail: 'Sweet · ripe · playful', sourceInventoryIds: ['inv-22'] },
    { id: 'jasmine', label: 'Jasmine', detail: 'Lush · floral · intoxicating', sourceInventoryIds: ['inv-23'] },
    { id: 'lavender', label: 'Lavender', detail: 'Herbal · calm · fresh', sourceInventoryIds: ['inv-25'] },
    { id: 'lemongrass', label: 'Lemongrass', detail: 'Green · citrus · bright', sourceInventoryIds: ['inv-27'] },
    { id: 'tangerine', label: 'Tangerine', detail: 'Juicy · citrus · lively', sourceInventoryIds: ['inv-28'] },
    { id: 'chamomile', label: 'Chamomile', detail: 'Soft · herbal · soothing', sourceInventoryIds: ['inv-30'] },
    { id: 'lime', label: 'Lime', detail: 'Sharp · citrus · sparkling', sourceInventoryIds: ['inv-31'] },
    { id: 'cedarwood', label: 'Cedarwood', detail: 'Dry · woody · refined', sourceInventoryIds: ['inv-33'] }
  ];

  /* ============================================================
     STYLE → NOTE RECOMMENDATIONS (UX ranking, not formulation)
     ============================================================ */
  var STYLE_RECOMMENDATIONS = {
    'fresh-clean': ['bergamot', 'lemon', 'mandarin', 'white-tea', 'green-tea', 'lemongrass', 'tangerine', 'lime', 'lavender'],
    'sweet-addictive': ['strawberry', 'peach-blossom', 'rose', 'jasmine', 'amber', 'sandalwood'],
    'dark-mysterious': ['black-musk', 'amber', 'sandalwood', 'cedarwood', 'rosewood', 'cinnamon'],
    'warm-seductive': ['amber', 'cinnamon', 'sandalwood', 'rose', 'jasmine', 'black-musk', 'ginger'],
    'floral-elegant': ['rose', 'jasmine', 'orange-blossom', 'ylang-ylang', 'lotus-blossom', 'cherry-blossom', 'geranium', 'peach-blossom'],
    'fruity-playful': ['strawberry', 'blackcurrant', 'peach-blossom', 'mandarin', 'orange', 'lemon', 'tangerine'],
    'woody-refined': ['sandalwood', 'cedarwood', 'rosewood', 'amber', 'black-musk', 'geranium'],
    'musky-intimate': ['musk', 'black-musk', 'sandalwood', 'rose', 'jasmine', 'white-tea']
  };

  /* ============================================================
     NOTE STAGES — which pyramid tier each customer note belongs to
     ============================================================ */
  var NOTE_STAGES = {
    // ── TOP NOTES (opening, first impression) ──────────────────
    'bergamot':    'top',
    'lemon':       'top',
    'lime':        'top',
    'mandarin':    'top',
    'orange':      'top',
    'lemongrass':  'top',
    'tangerine':   'top',
    'blackcurrant':'top',

    // ── HEART NOTES (character, body) ──────────────────────────
    'rose':          'heart',
    'jasmine':       'heart',
    'lavender':      'heart',
    'geranium':      'heart',
    'ylang-ylang':   'heart',
    'orange-blossom':'heart',
    'cherry-blossom':'heart',
    'lotus-blossom': 'heart',
    'peach-blossom': 'heart',
    'chamomile':     'heart',
    'white-tea':     'heart',
    'green-tea':     'heart',
    'ginger':        'heart',
    'cinnamon':      'heart',
    'strawberry':    'heart',

    // ── BASE NOTES (dry-down, foundation) ─────────────────────
    'sandalwood': 'base',
    'cedarwood':  'base',
    'rosewood':   'base',
    'black-musk': 'base',
    'musk':       'base',
    'amber':      'base',
  };

  /* ============================================================
     PAIRING TABLES
     Top  → which heart notes harmonise best
     Heart → which base notes complete the blend
     (Ordered from best match to acceptable match.)
  ============================================================ */
  var TOP_TO_HEART = {
    'bergamot':    ['jasmine','lavender','rose','geranium','white-tea','green-tea','chamomile','ginger'],
    'lemon':       ['lavender','chamomile','white-tea','green-tea','ginger','rose','jasmine'],
    'lime':        ['ginger','lavender','jasmine','chamomile','ylang-ylang'],
    'mandarin':    ['orange-blossom','rose','ylang-ylang','jasmine','cinnamon','peach-blossom'],
    'orange':      ['jasmine','orange-blossom','ylang-ylang','cinnamon','peach-blossom','rose'],
    'lemongrass':  ['geranium','lavender','chamomile','ginger','white-tea','green-tea'],
    'tangerine':   ['orange-blossom','ylang-ylang','jasmine','peach-blossom','rose'],
    'blackcurrant':['rose','jasmine','peach-blossom','cherry-blossom','lavender','ylang-ylang'],
  };

  var HEART_TO_BASE = {
    'jasmine':        ['sandalwood','musk','amber','rosewood'],
    'rose':           ['sandalwood','musk','amber','rosewood'],
    'lavender':       ['cedarwood','sandalwood','musk'],
    'ylang-ylang':    ['sandalwood','amber','black-musk'],
    'orange-blossom': ['musk','sandalwood','amber'],
    'geranium':       ['cedarwood','sandalwood','rosewood'],
    'chamomile':      ['sandalwood','musk'],
    'white-tea':      ['musk','sandalwood'],
    'green-tea':      ['sandalwood','cedarwood','musk'],
    'ginger':         ['amber','sandalwood','cedarwood','black-musk'],
    'cinnamon':       ['amber','sandalwood','black-musk'],
    'cherry-blossom': ['musk','sandalwood','amber'],
    'lotus-blossom':  ['musk','sandalwood'],
    'peach-blossom':  ['musk','sandalwood','amber'],
    'strawberry':     ['sandalwood','musk','amber'],
  };

  /* ============================================================
     DATA — customer-facing options + journey config
     ============================================================ */
  var DATA = {
    rawInventory: RAW_INVENTORY,
    customerNotes: CUSTOMER_NOTES,
    styleRecommendations: STYLE_RECOMMENDATIONS,

    recipients: [
      { id: 'her', label: 'For Her', detail: 'Elegant · expressive · personal' },
      { id: 'him', label: 'For Him', detail: 'Confident · refined · distinctive' },
      { id: 'unisex', label: 'Unisex', detail: 'Designed beyond labels' }
    ],

    styles: [
      { id: 'fresh-clean', label: 'Fresh & Clean', detail: 'Crisp · airy · effortless' },
      { id: 'sweet-addictive', label: 'Sweet & Addictive', detail: 'Warm · delicious · comforting' },
      { id: 'dark-mysterious', label: 'Dark & Mysterious', detail: 'Deep · smoky · captivating' },
      { id: 'warm-seductive', label: 'Warm & Seductive', detail: 'Amber · spice · sensual woods' },
      { id: 'floral-elegant', label: 'Floral & Elegant', detail: 'Soft florals · graceful · polished' },
      { id: 'fruity-playful', label: 'Fruity & Playful', detail: 'Juicy · bright · energetic' },
      { id: 'woody-refined', label: 'Woody & Refined', detail: 'Dry woods · smooth · sophisticated' },
      { id: 'musky-intimate', label: 'Musky & Intimate', detail: 'Clean musk · powder · skin-like' }
    ],

    intensities: [
      { id: 'soft', label: 'Soft', detail: 'Subtle · close to the skin' },
      { id: 'balanced', label: 'Balanced', detail: 'Present · versatile · refined' },
      { id: 'intense', label: 'Intense', detail: 'Rich · expressive · powerful' }
    ],

    /* Fixed bottle — configurable, not a customer selection step */
    bottle: {
      sizeLabel: null,
      sizeMl: null,
      enabled: false
    },

    limits: {
      styles: 2,
      notes: 3,
      nameMax: 18
    },

    steps: [
      { id: 'you', journey: 'you', label: 'You' },
      { id: 'style', journey: 'style', label: 'Your Style' },
      { id: 'scent', journey: 'scent', label: 'Your Scent' },
      { id: 'intensity', journey: 'intensity', label: 'Intensity' },
      { id: 'personalize', journey: 'personalize', label: 'Personalize' },
      { id: 'perfume', journey: 'perfume', label: 'Your Perfume' }
    ],

    journeyOrder: ['you', 'style', 'scent', 'intensity', 'personalize', 'perfume']
  };

  /* ============================================================
     STATE
     ============================================================ */
  function createInitialState() {
    return {
      recipient: null,
      styles: [],
      notes: [],       // always kept in sync: [topNote, heartNote, baseNote].filter(Boolean)
      topNote: null,   // stage 1 pick
      heartNote: null, // stage 2 pick (unlocks after topNote)
      baseNote: null,  // stage 3 pick (unlocks after heartNote)
      intensity: null,
      personalizationType: 'signature',
      personalizationText: '',
      formulaId: null,
      stepIndex: 0,
      exploreOpen: false
    };
  }

  /* Keeps state.notes in sync with the stage picks */
  function syncNotes() {
    state.notes = [state.topNote, state.heartNote, state.baseNote].filter(Boolean);
  }

  var state = createInitialState();

  /* ============================================================
     HELPERS
     ============================================================ */
  function byId(list, id) {
    for (var i = 0; i < list.length; i++) {
      if (list[i].id === id) return list[i];
    }
    return null;
  }

  function labelsFor(ids, list) {
    return ids
      .map(function (id) {
        var item = byId(list, id);
        return item ? item.label : id;
      })
      .filter(Boolean);
  }

  function escapeHtml(str) {
    return String(str || '')
      .replace(/&/g, '&amp;')
      .replace(/</g, '&lt;')
      .replace(/>/g, '&gt;')
      .replace(/"/g, '&quot;');
  }

  function prefersReducedMotion() {
    return window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  }

  function pad2(n) {
    return n < 10 ? '0' + n : String(n);
  }

  /**
   * Merge style recommendations. Shared notes (selected by both styles) rank first.
   * UX ranking only — not a chemical formula.
   */
  function getRecommendedNoteIds() {
    var selected = state.styles;
    if (!selected.length) return [];

    var counts = {};
    var order = [];

    selected.forEach(function (styleId) {
      var list = DATA.styleRecommendations[styleId] || [];
      list.forEach(function (noteId) {
        if (!counts[noteId]) {
          counts[noteId] = 0;
          order.push(noteId);
        }
        counts[noteId] += 1;
      });
    });

    var shared = [];
    var unique = [];
    order.forEach(function (noteId) {
      if (counts[noteId] >= 2) shared.push(noteId);
      else unique.push(noteId);
    });

    return shared.concat(unique);
  }

  function getExploreNoteIds(recommendedIds) {
    var recSet = {};
    recommendedIds.forEach(function (id) {
      recSet[id] = true;
    });
    return DATA.customerNotes
      .map(function (n) {
        return n.id;
      })
      .filter(function (id) {
        return !recSet[id];
      });
  }

  function characterLine() {
    if (state.styles.length < 2) return '';
    return state.styles
      .map(function (id) {
        var item = byId(DATA.styles, id);
        if (!item) return '';
        return item.label.split(/\s*&\s*/)[0].trim();
      })
      .filter(Boolean)
      .join(' / ') + ' character';
  }

  /* ============================================================
     VALIDATION
     ============================================================ */
  var Validation = {
    canContinue: function () {
      var step = DATA.steps[state.stepIndex];
      if (!step) return false;
      switch (step.id) {
        case 'you':
          return !!state.recipient;
        case 'style':
          return state.styles.length > 0 && state.styles.length <= DATA.limits.styles;
        case 'scent':
          return !!state.topNote && !!state.heartNote && !!state.baseNote;
        case 'intensity':
          return !!state.intensity;
        case 'personalize':
          if (state.personalizationType === 'personalized') {
            return state.personalizationText.trim().length > 0;
          }
          return true;
        case 'perfume':
          return true;
        default:
          return false;
      }
    }
  };

  /* ============================================================
     SHOPIFY INTEGRATION HOOKS (Phase 3)
     ============================================================ */
  var ShopifyHooks = {
    prepareFormulaId: function () {
      var alphabet = 'ABCDEFGHJKLMNPQRSTUVWXYZ23456789';
      var code = 'AS-';
      for (var i = 0; i < 5; i++) {
        code += alphabet.charAt(Math.floor(Math.random() * alphabet.length));
      }
      return code;
    },

    createPerfume: function (snapshot) {
      return Promise.resolve({ ok: false, reason: 'phase-3-pending', snapshot: snapshot });
    },

    getSnapshot: function () {
      return {
        recipient: state.recipient,
        styles: state.styles.slice(),
        notes: state.notes.slice(),
        intensity: state.intensity,
        personalizationType: state.personalizationType,
        personalizationText: state.personalizationText.trim(),
        formulaId: state.formulaId,
        bottle: DATA.bottle
      };
    }
  };

  /* ============================================================
     UI RENDERING
     ============================================================ */
  var UI = {
    root: null,
    panel: null,
    continueBtn: null,
    backBtn: null,
    transitioning: false,

    init: function (root) {
      this.root = root;
      this.panel = root.querySelector('[data-pb-step-panel]');
      this.continueBtn = root.querySelector('[data-pb-continue]');
      this.backBtn = root.querySelector('[data-pb-back]');
    },

    cardGrid: function (items, selectedIds, name, variant) {
      var gridClass = 'pb-grid';
      if (variant === 'styles') gridClass += ' pb-grid--styles';
      if (variant === 'intensity') gridClass += ' pb-grid--intensity';
      var html = '<div class="' + gridClass + '" role="group" aria-label="' + escapeHtml(name) + '">';
      items.forEach(function (item) {
        var selected = selectedIds.indexOf(item.id) !== -1;
        var extra = '';
        if (variant === 'styles') extra = ' pb-card--style pb-card--' + item.id;
        if (variant === 'intensity') extra = ' pb-card--intensity pb-card--intensity-' + item.id;
        html +=
          '<button type="button" class="pb-card' +
          extra +
          (selected ? ' is-selected' : '') +
          '" data-pb-option="' +
          escapeHtml(item.id) +
          '" aria-pressed="' +
          (selected ? 'true' : 'false') +
          '">' +
          (variant === 'styles' ? '<span class="pb-card__mark" aria-hidden="true"></span>' : '') +
          (variant === 'intensity'
            ? '<span class="pb-card__presence" aria-hidden="true"><span></span><span></span><span></span></span>'
            : '') +
          '<span class="pb-card__label">' +
          escapeHtml(item.label) +
          '</span>' +
          (item.detail
            ? '<span class="pb-card__detail">' + escapeHtml(item.detail) + '</span>'
            : '') +
          '<span class="pb-card__check" aria-hidden="true"></span>' +
          '</button>';
      });
      html += '</div>';
      return html;
    },

    noteButton: function (note, atLimit) {
      var selected = state.notes.indexOf(note.id) !== -1;
      var disabled = atLimit && !selected;
      return (
        '<button type="button" class="pb-note' +
        (selected ? ' is-selected' : '') +
        (disabled ? ' is-disabled' : '') +
        '" data-pb-option="' +
        escapeHtml(note.id) +
        '" aria-pressed="' +
        (selected ? 'true' : 'false') +
        '"' +
        (disabled ? ' aria-disabled="true"' : '') +
        '>' +
        '<span class="pb-note__name">' +
        escapeHtml(note.label) +
        '</span>' +
        '<span class="pb-note__detail">' +
        escapeHtml(note.detail) +
        '</span>' +
        '</button>'
      );
    },

    creationStrip: function () {
      if (!state.notes.length) {
        return (
          '<div class="pb-creation-strip is-empty" aria-live="polite">' +
          '<span class="pb-creation-strip__label">Your Creation</span>' +
          '<p class="pb-creation-strip__empty">Select up to three notes</p>' +
          '</div>'
        );
      }
      var chips = state.notes
        .map(function (id) {
          var note = byId(DATA.customerNotes, id);
          if (!note) return '';
          return (
            '<button type="button" class="pb-creation-chip" data-pb-remove-note="' +
            escapeHtml(note.id) +
            '">' +
            '<span>' +
            escapeHtml(note.label) +
            '</span>' +
            '<span class="pb-creation-chip__x" aria-hidden="true">×</span>' +
            '<span class="visually-hidden">Remove ' +
            escapeHtml(note.label) +
            '</span>' +
            '</button>'
          );
        })
        .join('');
      return (
        '<div class="pb-creation-strip" aria-live="polite">' +
        '<span class="pb-creation-strip__label">Your Creation</span>' +
        '<div class="pb-creation-strip__notes">' +
        chips +
        '</div></div>'
      );
    },

    /* ── Stage-aware note button ─────────────────────────────── */
    stageNoteButton: function (note, isSelected, isRecommended, isLocked) {
      var cls = 'pb-note';
      if (isSelected) cls += ' is-selected';
      if (isRecommended && !isSelected) cls += ' pb-note--recommended';
      if (!isRecommended && !isSelected && !isLocked) cls += ' pb-note--muted';
      if (isLocked) cls += ' is-disabled';
      return (
        '<button type="button" class="' + cls + '"' +
        ' data-pb-option="' + escapeHtml(note.id) + '"' +
        ' aria-pressed="' + (isSelected ? 'true' : 'false') + '"' +
        (isLocked ? ' aria-disabled="true"' : '') +
        '>' +
        (isRecommended && !isSelected
          ? '<span class="pb-note__rec-badge" aria-label="Pairs well">✦</span>'
          : '') +
        '<span class="pb-note__name">' + escapeHtml(note.label) + '</span>' +
        '<span class="pb-note__detail">' + escapeHtml(note.detail) + '</span>' +
        '</button>'
      );
    },

    /* ── 3-stage progressive note section ────────────────────── */
    noteSection: function () {
      var self = this;
      var html = '';

      /* ── Stage progress indicator ── */
      html += '<div class="pb-pyramid" aria-label="Fragrance layers">' +
        '<div class="pb-pyramid__step' + (state.topNote ? ' is-complete' : ' is-active') + '">' +
        '<span class="pb-pyramid__dot"></span>' +
        '<span class="pb-pyramid__label">Opening</span>' +
        '</div>' +
        '<div class="pb-pyramid__connector"></div>' +
        '<div class="pb-pyramid__step' +
          (state.heartNote ? ' is-complete' : (state.topNote ? ' is-active' : '')) + '">' +
        '<span class="pb-pyramid__dot"></span>' +
        '<span class="pb-pyramid__label">Heart</span>' +
        '</div>' +
        '<div class="pb-pyramid__connector"></div>' +
        '<div class="pb-pyramid__step' +
          (state.baseNote ? ' is-complete' : (state.heartNote ? ' is-active' : '')) + '">' +
        '<span class="pb-pyramid__dot"></span>' +
        '<span class="pb-pyramid__label">Base</span>' +
        '</div>' +
        '</div>';

      /* ── Stage 1: Top / Opening ── */
      var topNotes = DATA.customerNotes.filter(function (n) { return NOTE_STAGES[n.id] === 'top'; });
      var topDone = !!state.topNote;
      html += '<div class="pb-scent-stage pb-scent-stage--top' + (topDone ? ' is-complete' : ' is-active') + '">';
      html += '<div class="pb-scent-stage__head">' +
        '<div class="pb-scent-stage__num">01</div>' +
        '<div>' +
        '<h3 class="pb-scent-stage__title">Opening Note</h3>' +
        '<p class="pb-scent-stage__sub">The first impression — bright, sparkling, immediate</p>' +
        '</div>' +
        (topDone ? '<span class="pb-scent-stage__check" aria-hidden="true">✓</span>' : '') +
        '</div>';
      if (topDone) {
        var topObj = byId(DATA.customerNotes, state.topNote);
        html += '<div class="pb-scent-stage__selected-chip">' +
          '<span class="pb-scent-stage__chip-label">' + escapeHtml(topObj ? topObj.label : '') + '</span>' +
          '<button type="button" class="pb-scent-stage__chip-clear" data-pb-clear-stage="top" aria-label="Change opening note">Change</button>' +
          '</div>';
      } else {
        html += '<div class="pb-notes-grid" role="group" aria-label="Opening notes">';
        topNotes.forEach(function (n) {
          html += self.stageNoteButton(n, false, true, false);
        });
        html += '</div>';
      }
      html += '</div>'; // end stage 1

      /* ── Stage 2: Heart ── */
      var heartNotes = DATA.customerNotes.filter(function (n) { return NOTE_STAGES[n.id] === 'heart'; });
      var heartLocked = !state.topNote;
      var heartDone = !!state.heartNote;
      var heartRecs = state.topNote ? (TOP_TO_HEART[state.topNote] || []) : [];
      var heartRecSet = {};
      heartRecs.forEach(function (id) { heartRecSet[id] = true; });

      html += '<div class="pb-scent-stage pb-scent-stage--heart' +
        (heartDone ? ' is-complete' : (heartLocked ? ' is-locked' : ' is-active')) + '">';
      html += '<div class="pb-scent-stage__head">' +
        '<div class="pb-scent-stage__num">02</div>' +
        '<div>' +
        '<h3 class="pb-scent-stage__title">Heart Note</h3>' +
        '<p class="pb-scent-stage__sub">' +
          (heartLocked
            ? 'Choose your Opening note first'
            : '✦ highlighted notes pair best with ' + escapeHtml((byId(DATA.customerNotes, state.topNote) || {}).label || '')) +
        '</p>' +
        '</div>' +
        (heartDone ? '<span class="pb-scent-stage__check" aria-hidden="true">✓</span>' : '') +
        '</div>';

      if (heartDone) {
        var heartObj = byId(DATA.customerNotes, state.heartNote);
        html += '<div class="pb-scent-stage__selected-chip">' +
          '<span class="pb-scent-stage__chip-label">' + escapeHtml(heartObj ? heartObj.label : '') + '</span>' +
          '<button type="button" class="pb-scent-stage__chip-clear" data-pb-clear-stage="heart" aria-label="Change heart note">Change</button>' +
          '</div>';
      } else {
        html += '<div class="pb-notes-grid" role="group" aria-label="Heart notes"' + (heartLocked ? ' aria-disabled="true"' : '') + '>';
        /* recommended first */
        var heartOrdered = heartRecs.filter(function (id) { return byId(heartNotes, id); })
          .map(function (id) { return byId(DATA.customerNotes, id); }).filter(Boolean);
        var heartRest = heartNotes.filter(function (n) { return !heartRecSet[n.id]; });
        heartOrdered.concat(heartRest).forEach(function (n) {
          html += self.stageNoteButton(n, false, !!heartRecSet[n.id], heartLocked);
        });
        html += '</div>';
      }
      html += '</div>'; // end stage 2

      /* ── Stage 3: Base ── */
      var baseNotes = DATA.customerNotes.filter(function (n) { return NOTE_STAGES[n.id] === 'base'; });
      var baseLocked = !state.heartNote;
      var baseDone = !!state.baseNote;
      var baseRecs = state.heartNote ? (HEART_TO_BASE[state.heartNote] || []) : [];
      var baseRecSet = {};
      baseRecs.forEach(function (id) { baseRecSet[id] = true; });

      html += '<div class="pb-scent-stage pb-scent-stage--base' +
        (baseDone ? ' is-complete' : (baseLocked ? ' is-locked' : ' is-active')) + '">';
      html += '<div class="pb-scent-stage__head">' +
        '<div class="pb-scent-stage__num">03</div>' +
        '<div>' +
        '<h3 class="pb-scent-stage__title">Base Note</h3>' +
        '<p class="pb-scent-stage__sub">' +
          (baseLocked
            ? 'Choose your Heart note first'
            : '✦ highlighted notes anchor ' + escapeHtml((byId(DATA.customerNotes, state.heartNote) || {}).label || '') + ' beautifully') +
        '</p>' +
        '</div>' +
        (baseDone ? '<span class="pb-scent-stage__check" aria-hidden="true">✓</span>' : '') +
        '</div>';

      if (baseDone) {
        var baseObj = byId(DATA.customerNotes, state.baseNote);
        html += '<div class="pb-scent-stage__selected-chip">' +
          '<span class="pb-scent-stage__chip-label">' + escapeHtml(baseObj ? baseObj.label : '') + '</span>' +
          '<button type="button" class="pb-scent-stage__chip-clear" data-pb-clear-stage="base" aria-label="Change base note">Change</button>' +
          '</div>';
      } else {
        html += '<div class="pb-notes-grid" role="group" aria-label="Base notes"' + (baseLocked ? ' aria-disabled="true"' : '') + '>';
        var baseOrdered = baseRecs.filter(function (id) { return byId(baseNotes, id); })
          .map(function (id) { return byId(DATA.customerNotes, id); }).filter(Boolean);
        var baseRest = baseNotes.filter(function (n) { return !baseRecSet[n.id]; });
        baseOrdered.concat(baseRest).forEach(function (n) {
          html += self.stageNoteButton(n, false, !!baseRecSet[n.id], baseLocked);
        });
        html += '</div>';
      }
      html += '</div>'; // end stage 3

      html += '<p class="pb-notes-disclaimer">These selections shape your scent profile. Your final fragrance will be crafted by Al Sultan.</p>';

      return html;
    },

    personalization: function () {
      var isCustom = state.personalizationType === 'personalized';
      var name =
        isCustom && state.personalizationText.trim()
          ? state.personalizationText.trim()
          : isCustom
            ? 'YOUR NAME'
            : 'AL SULTAN';
      var bottleHint =
        DATA.bottle.enabled && DATA.bottle.sizeLabel
          ? '<p class="pb-personalize__bottle-hint">' + escapeHtml(DATA.bottle.sizeLabel) + '</p>'
          : '';

      return (
        '<div class="pb-personalize pb-personalize--split">' +
        '<div class="pb-personalize__controls">' +
        '<div class="pb-grid pb-grid--two" role="group" aria-label="Presentation">' +
        '<button type="button" class="pb-card' +
        (!isCustom ? ' is-selected' : '') +
        '" data-pb-personalize="signature" aria-pressed="' +
        (!isCustom ? 'true' : 'false') +
        '"><span class="pb-card__label">Al Sultan Signature</span><span class="pb-card__detail">Classic Al Sultan presentation.</span><span class="pb-card__check" aria-hidden="true"></span></button>' +
        '<button type="button" class="pb-card' +
        (isCustom ? ' is-selected' : '') +
        '" data-pb-personalize="personalized" aria-pressed="' +
        (isCustom ? 'true' : 'false') +
        '"><span class="pb-card__label">Personalized</span><span class="pb-card__detail">Add your own fragrance name.</span><span class="pb-card__check" aria-hidden="true"></span></button>' +
        '</div>' +
        (isCustom
          ? '<div class="pb-personalize__field">' +
            '<label class="pb-personalize__label" for="pb-perfume-name">Name Your Perfume</label>' +
            '<input id="pb-perfume-name" class="pb-personalize__input" type="text" maxlength="' +
            DATA.limits.nameMax +
            '" placeholder="MIDNIGHT 01" value="' +
            escapeHtml(state.personalizationText) +
            '" autocomplete="off" data-pb-name-input />' +
            '<p class="pb-personalize__hint">Up to ' +
            DATA.limits.nameMax +
            ' characters</p></div>'
          : '<p class="pb-personalize__lead">Your bottle will carry the classic Al Sultan signature.</p>') +
        '</div>' +
        '<div class="pb-personalize__stage">' +
        '<div class="pb-bottle-preview pb-bottle-preview--hero" data-pb-bottle-preview aria-hidden="true">' +
        '<span class="pb-bottle-preview__halo"></span>' +
        '<div class="pb-bottle-preview__glass">' +
        '<div class="pb-bottle-preview__label">' +
        '<span class="pb-bottle-preview__name" data-pb-label-name>' +
        escapeHtml(name.toUpperCase()) +
        '</span>' +
        '<span class="pb-bottle-preview__brand">AL SULTAN</span>' +
        '<span class="pb-bottle-preview__sub">CUSTOM PARFUM</span>' +
        '</div></div>' +
        bottleHint +
        '</div></div></div>'
      );
    },

    review: function () {
      var styleLabels = labelsFor(state.styles, DATA.styles);
      var noteLabels = labelsFor(state.notes, DATA.customerNotes);
      var intensity = byId(DATA.intensities, state.intensity);
      var title =
        state.personalizationType === 'personalized' && state.personalizationText.trim()
          ? state.personalizationText.trim().toUpperCase()
          : 'YOUR SIGNATURE';
      var mood = styleLabels.join(' · ');
      var character = characterLine();

      return (
        '<div class="pb-review pb-review--reveal">' +
        '<p class="pb-review__kicker">Your Signature Is Ready</p>' +
        '<div class="pb-review__stage">' +
        '<div class="pb-review__bottle" aria-hidden="true">' +
        '<span class="pb-review__halo"></span>' +
        '<div class="pb-bottle-preview__glass pb-bottle-preview__glass--review">' +
        '<div class="pb-bottle-preview__label">' +
        '<span class="pb-bottle-preview__name">' +
        escapeHtml(title) +
        '</span>' +
        '<span class="pb-bottle-preview__brand">AL SULTAN</span>' +
        '<span class="pb-bottle-preview__sub">CUSTOM PARFUM</span>' +
        '</div></div></div>' +
        '<div class="pb-review__card">' +
        '<h3 class="pb-review__title">' +
        escapeHtml(title) +
        '</h3>' +
        (mood ? '<p class="pb-review__mood">' + escapeHtml(mood) + '</p>' : '') +
        (character ? '<p class="pb-review__character">' + escapeHtml(character) + '</p>' : '') +
        '<dl class="pb-review__meta">' +
        '<div><dt>Style</dt><dd>' +
        escapeHtml(mood || '—') +
        '</dd></div>' +
        '<div><dt>Your Notes</dt><dd>' +
        escapeHtml(noteLabels.join(' · ') || '—') +
        '</dd></div>' +
        '<div><dt>Intensity</dt><dd>' +
        escapeHtml(intensity ? intensity.label : '—') +
        '</dd></div>' +
        '<div><dt>Presentation</dt><dd>' +
        (state.personalizationType === 'personalized' ? 'Personalized' : 'Al Sultan Signature') +
        '</dd></div>' +
        '</dl>' +
        '</div></div>' +
        '<div class="pb-review__actions">' +
        '<button type="button" class="pb-review__create" data-pb-create aria-disabled="true">Create My Perfume</button>' +
        '<button type="button" class="pb-review__edit" data-pb-edit>Edit My Creation</button>' +
        '</div>' +
        '<p class="pb-review__note">Your fragrance profile is ready. Checkout connection arrives in the next phase.</p>' +
        '</div>'
      );
    },

    stepCopy: function (stepId) {
      var map = {
        you: {
          heading: 'Who are we creating for?',
          support: 'This gives us a starting point. Your fragrance can still go in any direction you choose.'
        },
        style: {
          heading: 'How should your fragrance feel?',
          support: 'Choose the mood you want your scent to leave behind.'
        },
        scent: {
          heading: 'Build Your Scent',
          support: 'Choose up to three notes that will shape the character of your fragrance.'
        },
        intensity: {
          heading: 'How should your fragrance wear?',
          support: ''
        },
        personalize: {
          heading: 'Make It Yours',
          support: 'Finish your fragrance with the Al Sultan signature or give it a name of your own.'
        },
        perfume: {
          heading: 'Your Signature Is Ready',
          support: ''
        }
      };
      return map[stepId] || { heading: '', support: '' };
    },

    buildStepHtml: function () {
      var step = DATA.steps[state.stepIndex];
      if (!step) return '';
      var copy = this.stepCopy(step.id);
      var body = '';

      switch (step.id) {
        case 'you':
          body = this.cardGrid(DATA.recipients, state.recipient ? [state.recipient] : [], 'Recipient');
          break;
        case 'style':
          body = this.cardGrid(DATA.styles, state.styles, 'Fragrance style', 'styles');
          break;
        case 'scent':
          body = this.noteSection();
          break;
        case 'intensity':
          body = this.cardGrid(
            DATA.intensities,
            state.intensity ? [state.intensity] : [],
            'Intensity',
            'intensity'
          );
          break;
        case 'personalize':
          body = this.personalization();
          break;
        case 'perfume':
          body = this.review();
          break;
      }

      var header =
        step.id === 'perfume'
          ? ''
          : '<header class="pb-step__header">' +
            '<h2 class="pb-step__heading">' +
            escapeHtml(copy.heading) +
            '</h2>' +
            (copy.support
              ? '<p class="pb-step__support">' + escapeHtml(copy.support) + '</p>'
              : '') +
            '</header>';

      return (
        '<div class="pb-step__content' +
        (step.id === 'perfume' ? ' pb-step__content--payoff' : '') +
        '" data-pb-step-id="' +
        escapeHtml(step.id) +
        '">' +
        header +
        '<div class="pb-step__body">' +
        body +
        '</div></div>'
      );
    },

    renderStep: function (direction) {
      var self = this;
      if (!this.panel) return;

      var html = this.buildStepHtml();
      var reduce = prefersReducedMotion();
      var existing = this.panel.querySelector('.pb-step__content');

      if (!existing || reduce || !direction) {
        this.panel.innerHTML = html;
        this.updateChrome();
        this.bindStepEvents();
        return;
      }

      if (this.transitioning) return;
      this.transitioning = true;

      /* Sequence: exit content → journey advances → enter content */
      existing.classList.remove('is-enter', 'is-enter-back', 'pb-step__content--payoff');
      existing.classList.add(direction === 'back' ? 'is-exit-back' : 'is-exit');
      this.root.classList.add('is-journey-advancing');
      this.updateChrome();

      window.setTimeout(function () {
        self.panel.innerHTML = html;
        var next = self.panel.querySelector('.pb-step__content');
        if (next) {
          if (next.getAttribute('data-pb-step-id') === 'perfume') {
            next.classList.add('pb-step__content--payoff');
          } else {
            next.classList.add(direction === 'back' ? 'is-enter-back' : 'is-enter');
          }
        }
        self.bindStepEvents();
        window.setTimeout(function () {
          self.root.classList.remove('is-journey-advancing');
          self.transitioning = false;
          self.updateChrome();
        }, MOTION_ENTER_MS);
      }, MOTION_EXIT_MS);
    },

    updateChrome: function () {
      var step = DATA.steps[state.stepIndex];
      if (!step) return;

      var journeyIndex = DATA.journeyOrder.indexOf(step.journey);
      var pathFill = this.root.querySelector('[data-pb-path-fill]');
      var pathEnergy = this.root.querySelector('[data-pb-path-energy]');
      var pct =
        DATA.journeyOrder.length <= 1
          ? 100
          : (journeyIndex / (DATA.journeyOrder.length - 1)) * 100;
      if (pathFill) {
        pathFill.style.width = pct + '%';
      }
      if (pathEnergy) {
        pathEnergy.style.left = pct + '%';
      }

      this.root.querySelectorAll('[data-journey]').forEach(function (el) {
        var key = el.getAttribute('data-journey');
        var idx = DATA.journeyOrder.indexOf(key);
        el.classList.toggle('is-active', key === step.journey);
        el.classList.toggle('is-complete', idx < journeyIndex);
        el.classList.toggle('is-payoff', key === 'perfume' && step.journey === 'perfume');
      });

      var countEl = this.root.querySelector('[data-pb-mobile-count]');
      var labelEl = this.root.querySelector('[data-pb-mobile-label]');
      var fillEl = this.root.querySelector('[data-pb-mobile-fill]');
      var hintEl = this.root.querySelector('[data-pb-mobile-hint]');
      var total = DATA.steps.length;
      var current = state.stepIndex + 1;

      if (countEl) countEl.textContent = pad2(current) + ' / ' + pad2(total);
      if (labelEl) labelEl.textContent = step.label;
      if (fillEl) fillEl.style.width = (current / total) * 100 + '%';
      if (hintEl) {
        var prev = state.stepIndex > 0 ? DATA.steps[state.stepIndex - 1].label : '';
        var next = state.stepIndex < total - 1 ? DATA.steps[state.stepIndex + 1].label : '';
        var bits = [];
        if (prev) bits.push(prev);
        if (next) bits.push(next);
        hintEl.textContent = bits.length ? bits.join('  ·  ') : '';
      }

      if (this.backBtn) {
        this.backBtn.disabled = state.stepIndex === 0 || this.transitioning;
        this.backBtn.hidden = step.id === 'perfume';
      }

      var actions = this.root.querySelector('[data-pb-actions]');
      if (actions) {
        actions.hidden = step.id === 'perfume';
      }

      if (this.continueBtn) {
        this.continueBtn.disabled = !Validation.canContinue() || this.transitioning;
      }
    },

    bindStepEvents: function () {
      var self = this;
      var step = DATA.steps[state.stepIndex];

      this.panel.querySelectorAll('[data-pb-option]').forEach(function (btn) {
        btn.addEventListener('click', function () {
          if (btn.getAttribute('aria-disabled') === 'true') return;
          var id = btn.getAttribute('data-pb-option');
          self.toggleSelection(step.id, id);
        });
      });

      /* Clear-stage buttons ("Change" in the selected chip) */
      this.panel.querySelectorAll('[data-pb-clear-stage]').forEach(function (btn) {
        btn.addEventListener('click', function () {
          var stage = btn.getAttribute('data-pb-clear-stage');
          if (stage === 'top') {
            state.topNote = null;
            state.heartNote = null;
            state.baseNote = null;
          } else if (stage === 'heart') {
            state.heartNote = null;
            state.baseNote = null;
          } else if (stage === 'base') {
            state.baseNote = null;
          }
          syncNotes();
          self.renderStep(null);
        });
      });

      var exploreToggle = this.panel.querySelector('[data-pb-explore-toggle]');
      if (exploreToggle) {
        exploreToggle.addEventListener('click', function () {
          state.exploreOpen = !state.exploreOpen;
          self.renderStep(null);
        });
      }

      this.panel.querySelectorAll('[data-pb-remove-note]').forEach(function (btn) {
        btn.addEventListener('click', function () {
          var id = btn.getAttribute('data-pb-remove-note');
          self.toggleMulti('notes', id, DATA.limits.notes);
          self.renderStep(null);
        });
      });

      this.panel.querySelectorAll('[data-pb-personalize]').forEach(function (btn) {
        btn.addEventListener('click', function () {
          state.personalizationType = btn.getAttribute('data-pb-personalize');
          if (state.personalizationType === 'signature') state.personalizationText = '';
          self.renderStep(null);
        });
      });

      var nameInput = this.panel.querySelector('[data-pb-name-input]');
      if (nameInput) {
        nameInput.addEventListener('input', function () {
          state.personalizationText = nameInput.value.slice(0, DATA.limits.nameMax);
          var label = self.panel.querySelector('[data-pb-label-name]');
          if (label) {
            label.textContent = (state.personalizationText.trim() || 'YOUR NAME').toUpperCase();
            label.classList.remove('is-pulse');
            void label.offsetWidth;
            label.classList.add('is-pulse');
          }
          self.updateChrome();
        });
      }

      var editBtn = this.panel.querySelector('[data-pb-edit]');
      if (editBtn) {
        editBtn.addEventListener('click', function () {
          state.stepIndex = 0;
          self.renderStep('back');
        });
      }

      var createBtn = this.panel.querySelector('[data-pb-create]');
      if (createBtn) {
        createBtn.addEventListener('click', function (evt) {
          evt.preventDefault();
          createBtn.classList.add('is-armed');
          if (!state.formulaId) {
            state.formulaId = ShopifyHooks.prepareFormulaId();
          }
          createBtn.setAttribute('aria-disabled', 'true');
          ShopifyHooks.createPerfume(ShopifyHooks.getSnapshot());
        });
      }
    },

    toggleSelection: function (stepId, id) {
      switch (stepId) {
        case 'you':
          state.recipient = id;
          break;
        case 'style':
          this.toggleMulti('styles', id, DATA.limits.styles);
          break;
        case 'scent': {
          /* Determine which stage this note belongs to and assign it */
          var stage = NOTE_STAGES[id];
          if (stage === 'top') {
            /* Changing top note clears downstream choices */
            if (state.topNote === id) {
              state.topNote = null;
            } else {
              state.topNote = id;
              /* Clear heart+base if they no longer fit the new top note */
              if (state.heartNote && TOP_TO_HEART[id] &&
                  TOP_TO_HEART[id].indexOf(state.heartNote) === -1) {
                // keep heart even if not top-rec (user's choice)
              }
            }
            syncNotes();
          } else if (stage === 'heart' && state.topNote) {
            if (state.heartNote === id) {
              state.heartNote = null;
              state.baseNote = null; // changing heart invalidates base rec
            } else {
              state.heartNote = id;
              /* Clear base if it no longer fits the new heart */
              if (state.baseNote && HEART_TO_BASE[id] &&
                  HEART_TO_BASE[id].indexOf(state.baseNote) === -1) {
                // keep base even if not heart-rec
              }
            }
            syncNotes();
          } else if (stage === 'base' && state.heartNote) {
            state.baseNote = state.baseNote === id ? null : id;
            syncNotes();
          }
          break;
        }
        case 'intensity':
          state.intensity = id;
          break;
      }
      this.renderStep(null);
    },

    toggleMulti: function (key, id, limit) {
      var list = state[key];
      var idx = list.indexOf(id);
      if (idx !== -1) {
        list.splice(idx, 1);
      } else if (list.length < limit) {
        list.push(id);
      }
    }
  };

  /* ============================================================
     NAVIGATION
     ============================================================ */
  var Navigation = {
    start: function (root) {
      var intro = root.querySelector('[data-pb-intro]');
      var shell = root.querySelector('[data-pb-shell]');
      if (intro) intro.hidden = true;
      if (shell) {
        shell.hidden = false;
        shell.classList.add('is-active');
      }
      state = createInitialState();
      UI.renderStep(null);
      if (shell) {
        shell.scrollIntoView({
          behavior: prefersReducedMotion() ? 'auto' : 'smooth',
          block: 'start'
        });
      }
    },

    next: function () {
      if (!Validation.canContinue() || UI.transitioning) return;
      if (state.stepIndex < DATA.steps.length - 1) {
        state.stepIndex += 1;
        if (DATA.steps[state.stepIndex].id !== 'scent') {
          state.exploreOpen = false;
        }
        UI.renderStep('forward');
      }
    },

    back: function () {
      if (UI.transitioning) return;
      if (state.stepIndex > 0) {
        state.stepIndex -= 1;
        UI.renderStep('back');
      }
    }
  };

  /* ============================================================
     BOOT
     ============================================================ */
  function boot(root) {
    if (!root || root.dataset.pbReady) return;
    root.dataset.pbReady = 'true';
    UI.init(root);

    var startBtn = root.querySelector('[data-pb-start]');
    if (startBtn) {
      startBtn.addEventListener('click', function () {
        Navigation.start(root);
      });
    }

    var continueBtn = root.querySelector('[data-pb-continue]');
    if (continueBtn) {
      continueBtn.addEventListener('click', function () {
        Navigation.next();
      });
    }

    var backBtn = root.querySelector('[data-pb-back]');
    if (backBtn) {
      backBtn.addEventListener('click', function () {
        Navigation.back();
      });
    }

    root._perfumeBuilder = {
      getState: function () {
        return ShopifyHooks.getSnapshot();
      },
      getData: function () {
        return DATA;
      },
      getRawInventory: function () {
        return RAW_INVENTORY;
      },
      hooks: ShopifyHooks
    };
  }

  function initAll() {
    document.querySelectorAll('[data-perfume-builder]').forEach(boot);
  }

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', initAll);
  } else {
    initAll();
  }

  document.addEventListener('shopify:section:load', function (event) {
    var section =
      event.target && event.target.querySelector
        ? event.target.querySelector('[data-perfume-builder]') ||
          (event.target.matches && event.target.matches('[data-perfume-builder]')
            ? event.target
            : null)
        : null;
    if (section) {
      delete section.dataset.pbReady;
      state = createInitialState();
      boot(section);
    }
  });
})();
