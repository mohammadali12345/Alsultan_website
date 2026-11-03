/**
 * Al Sultan — Perfume Builder V2 (guided atelier)
 * Modules: DATA · ENGINE · STATE · STORAGE · VALIDATION · ORDER HOOKS · SCENE · UI · NAVIGATION · BOOT
 *
 * Collects a customer scent *profile*, not a chemical formula.
 * Note metadata lives in perfume-builder-notes.js (window.AlSultanPerfumeNotes).
 * Ordering: enabled only when the section has a product assigned (data-pb-variant). The price
 * always comes from that Shopify variant; nothing in the builder changes it.
 */
(function () {
  'use strict';

  var META = window.AlSultanPerfumeNotes;
  if (!META) return;

  var MOTION_EXIT_MS = 180;
  var MOTION_ENTER_MS = 320;
  var AUTO_ADVANCE_RECIPIENT_MS = 520;
  var AUTO_ADVANCE_STYLE_MS = 1900;
  var STORAGE_KEY = 'alsultan-perfume-builder:v2';

  /* ============================================================
     DATA — journey config (notes and styles come from META)
     ============================================================ */
  var DATA = {
    customerNotes: META.notes,
    styles: META.styles,

    recipients: [
      { id: 'her', label: 'For Her', detail: 'Elegant and expressive' },
      { id: 'him', label: 'For Him', detail: 'Confident and refined' },
      { id: 'unisex', label: 'For Everyone', detail: 'Beyond labels' }
    ],

    intensities: [
      { id: 'soft', label: 'Soft', detail: 'Close to the skin. Discreet and personal.', level: 0.25, word: 'Delicate' },
      { id: 'balanced', label: 'Balanced', detail: 'Noticeable without overpowering.', level: 0.55, word: 'Elegant' },
      { id: 'intense', label: 'Intense', detail: 'Rich and expressive. Makes a statement.', level: 0.9, word: 'Bold' }
    ],

    tiers: [
      { id: 'top', title: 'Bright openings', short: 'Opening' },
      { id: 'heart', title: 'Heart notes', short: 'Heart' },
      { id: 'base', title: 'Lasting base', short: 'Base' }
    ],

    personality: [
      { key: 'fresh', label: 'Freshness' },
      { key: 'sweet', label: 'Sweetness' },
      { key: 'warm', label: 'Warmth' },
      { key: 'floral', label: 'Floral' },
      { key: 'woody', label: 'Woody' },
      { key: 'intensity', label: 'Intensity' }
    ],

    /* Filled from the page in UI.init: the assigned Shopify variant, its price and the bottle size.
       Without a variant the builder stays in preview mode. */
    ordering: { enabled: false, variantId: null, price: '', size: '50ml' },

    limits: { styles: 2, notes: 6, nameMax: 18, suggestions: 4 },
    numberWords: ['zero', 'one', 'two', 'three', 'four', 'five', 'six'],

    steps: [
      { id: 'you', label: 'For', cta: 'Continue' },
      { id: 'style', label: 'Personality', cta: 'See my notes' },
      { id: 'scent', label: 'Notes', cta: 'Continue' },
      { id: 'intensity', label: 'Intensity', cta: 'Continue' },
      { id: 'personalize', label: 'Name', cta: 'Reveal my perfume' },
      { id: 'perfume', label: 'Reveal', cta: '' }
    ]
  };

  var NAME_PATTERN = /^[\p{L}\p{M}\p{N} &'.\-]*$/u;

  /* Small line icons, one per scent family (decorative). */
  var GLYPHS = {
    citrus: '<circle cx="12" cy="12" r="8"/><path d="M12 4v16M4 12h16M6.3 6.3l11.4 11.4M17.7 6.3 6.3 17.7"/>',
    fruity: '<circle cx="12" cy="14" r="6"/><path d="M12 8c0-2 1-4 4-4M12 8c-1.5-1.8-3.5-2-5-1.5"/>',
    tea: '<path d="M5 19c0-8 5-13 14-14-1 9-6 14-14 14Z"/><path d="M5 19 13 11"/>',
    aromatic: '<path d="M12 21V5"/><path d="M12 9c-3 0-5-2-5-4 3 0 5 1 5 4Zm0 0c3 0 5-2 5-4-3 0-5 1-5 4Zm0 6c-3 0-5-2-5-4 3 0 5 1 5 4Zm0 0c3 0 5-2 5-4-3 0-5 1-5 4Z"/>',
    floral: '<circle cx="12" cy="12" r="2.2"/><path d="M12 9.8C10 6 10.5 3.5 12 3c1.5.5 2 3 0 6.8Zm0 4.4c2 3.8 1.5 6.3 0 6.8-1.5-.5-2-3 0-6.8ZM9.8 12C6 14 3.5 13.5 3 12c.5-1.5 3-2 6.8 0Zm4.4 0c3.8-2 6.3-1.5 6.8 0-.5 1.5-3 2-6.8 0Z"/>',
    'white-floral': '<circle cx="12" cy="12" r="2"/><path d="m12 3 1.6 6.2L20 8l-4.9 4L20 16l-6.4-1.2L12 21l-1.6-6.2L4 16l4.9-4L4 8l6.4 1.2Z"/>',
    spice: '<path d="m12 3 2 6.5 6.5-2-4 5.5 4 5.5-6.5-2L12 23l-2-6.5-6.5 2 4-5.5-4-5.5 6.5 2Z" transform="scale(.9) translate(1.3 0)"/>',
    woody: '<circle cx="12" cy="12" r="9"/><circle cx="12" cy="12" r="5.5"/><circle cx="12" cy="12" r="2"/>',
    musk: '<circle cx="9" cy="13" r="5"/><circle cx="15.5" cy="10" r="4"/><circle cx="15" cy="16.5" r="3"/>',
    amber: '<path d="M12 3c3.5 5 6 8 6 11a6 6 0 0 1-12 0c0-3 2.5-6 6-11Z"/><path d="M9.5 15a2.5 2.5 0 0 0 2.5 2.5"/>'
  };

  /* ============================================================
     HELPERS
     ============================================================ */
  function byId(list, id) {
    for (var i = 0; i < list.length; i++) {
      if (list[i].id === id) return list[i];
    }
    return null;
  }

  function note(id) {
    return byId(DATA.customerNotes, id);
  }

  function style(id) {
    return byId(DATA.styles, id);
  }

  function labelsFor(ids, list) {
    return ids
      .map(function (id) {
        var item = byId(list, id);
        return item ? item.label : '';
      })
      .filter(Boolean);
  }

  function joinWords(words) {
    if (words.length < 2) return words.join('');
    return words.slice(0, -1).join(', ') + ' and ' + words[words.length - 1];
  }

  function escapeHtml(str) {
    return String(str == null ? '' : str)
      .replace(/&/g, '&amp;')
      .replace(/</g, '&lt;')
      .replace(/>/g, '&gt;')
      .replace(/"/g, '&quot;');
  }

  function prefersReducedMotion() {
    return window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  }

  function stylesKey(styles) {
    return styles.slice().sort().join('+');
  }

  function glyph(family) {
    return '<svg class="pb-glyph" viewBox="0 0 24 24" aria-hidden="true" focusable="false">' + (GLYPHS[family] || GLYPHS.musk) + '</svg>';
  }

  function tone(family) {
    return (META.familyTones[family] || {}).tone || '#c8952a';
  }

  /* ============================================================
     ENGINE — deterministic, explainable recommendations
     Rules (see docs/perfume-builder/README.md):
       +3   the note defines a chosen style
       +2   classic pairing with a chosen note (PAIRINGS, either direction)
       +1   its family harmonises (level 2) with a chosen note's family
       +1   it fills a tier (opening / heart / base) the blend is missing
       +0.5 recipient affinity (tie-breaker only, never shown as a reason)
     Recommended when score ≥ 3. Ties keep catalogue order.
     ============================================================ */
  var Engine = {
    harmony: function (famA, famB) {
      var h = META.familyHarmony;
      var a = (h[famA] && h[famA][famB]) || 0;
      var b = (h[famB] && h[famB][famA]) || 0;
      return Math.max(a, b);
    },

    paired: function (a, b) {
      var p = META.pairings;
      return (p[a] && p[a].indexOf(b) !== -1) || (p[b] && p[b].indexOf(a) !== -1);
    },

    /* Score one candidate note against the current choices.
       Shown reasons (strongest first): personality +3, classic pairing +2 (up to +4), family harmony +1 (up to +2),
       a missing tier +1.5. Silent adjustments keep a six-note blend balanced: a tier that already has its share
       (two of six) −1, three or more −2; a family already chosen twice −1; families with no known harmony and
       no pairing −0.5 each (up to −1). The recipient adds +0.5 as a tie-breaker and is never shown. */
    scoreNote: function (s, id) {
      var n = note(id);
      var score = 0;
      var reasons = [];
      s.styles.forEach(function (styleId) {
        var st = style(styleId);
        if (st && st.notes.indexOf(id) !== -1) {
          score += 3;
          reasons.push({ w: 3, text: 'Suits your ' + st.short.toLowerCase() + ' style' });
        }
      });
      var tierCount = {};
      var familyCount = {};
      var pairBonus = 0;
      var harmonyBonus = 0;
      var clash = 0;
      s.notes.forEach(function (selId) {
        var sel = note(selId);
        if (!sel) return;
        tierCount[sel.tier] = (tierCount[sel.tier] || 0) + 1;
        familyCount[sel.family] = (familyCount[sel.family] || 0) + 1;
        if (Engine.paired(selId, id)) {
          if (pairBonus < 4) {
            pairBonus += 2;
            reasons.push({ w: 2, text: 'Pairs beautifully with ' + sel.label });
          }
        } else if (sel.family !== n.family) {
          var h = Engine.harmony(sel.family, n.family);
          if (h === 2 && harmonyBonus < 2) {
            harmonyBonus += 1;
            reasons.push({ w: 1, text: 'Blends well with ' + sel.label });
          } else if (h === 0) {
            clash += 0.5;
          }
        }
      });
      score += pairBonus + harmonyBonus - Math.min(clash, 1);
      var share = Math.ceil(DATA.limits.notes / DATA.tiers.length);
      var inTier = tierCount[n.tier] || 0;
      if (s.notes.length && !inTier) {
        score += 1.5;
        reasons.push({
          w: 1.5,
          text: n.tier === 'base' ? 'Adds depth and a warm finish' : n.tier === 'top' ? 'Adds a bright opening' : 'Adds a heart to your blend'
        });
      } else if (inTier > share) {
        score -= 2;
      } else if (inTier === share) {
        score -= 1;
      }
      if ((familyCount[n.family] || 0) >= 2) score -= 1;
      var affinity = META.recipientAffinity[s.recipient] || [];
      if (affinity.indexOf(n.family) !== -1) score += 0.5;
      reasons.sort(function (x, y) {
        return y.w - x.w;
      });
      return { id: id, score: score, reasons: reasons, recommended: score >= 3 && reasons.length > 0 };
    },

    /* How the chosen notes are spread across top, heart and base. */
    balance: function (s) {
      var out = { top: 0, heart: 0, base: 0 };
      s.notes.forEach(function (id) {
        var n = note(id);
        if (n) out[n.tier] += 1;
      });
      return out;
    },

    scoreAll: function (s) {
      var map = {};
      DATA.customerNotes.forEach(function (n) {
        map[n.id] = s.notes.indexOf(n.id) === -1 ? Engine.scoreNote(s, n.id) : null;
      });
      return map;
    },

    suggestions: function (s, limit) {
      var scores = Engine.scoreAll(s);
      return DATA.customerNotes
        .map(function (n, i) {
          return { r: scores[n.id], i: i };
        })
        .filter(function (x) {
          return x.r && x.r.recommended;
        })
        .sort(function (a, b) {
          return b.r.score - a.r.score || a.i - b.i;
        })
        .slice(0, limit)
        .map(function (x) {
          return x.r;
        });
    },

    /* Personality, 0–100 per dimension, from note profiles (weighted by tier) and style priors. */
    profile: function (s) {
      var tierWeight = { top: 1, heart: 1.15, base: 1.3 };
      function mean(vectors, weights) {
        var out = [0, 0, 0, 0, 0, 0];
        var total = 0;
        vectors.forEach(function (v, i) {
          var w = weights ? weights[i] : 1;
          total += w;
          for (var d = 0; d < 6; d++) out[d] += (v[d] / 3) * w;
        });
        return out.map(function (x) {
          return total ? x / total : 0;
        });
      }
      var noteObjs = s.notes.map(note).filter(Boolean);
      var styleObjs = s.styles.map(style).filter(Boolean);
      if (!noteObjs.length && !styleObjs.length) return null;

      var styleVec = styleObjs.length ? mean(styleObjs.map(function (x) { return x.profile; })) : null;
      var noteVec = noteObjs.length
        ? mean(
            noteObjs.map(function (x) { return x.profile; }),
            noteObjs.map(function (x) { return tierWeight[x.tier]; })
          )
        : null;
      var v = [];
      for (var d = 0; d < 6; d++) {
        if (noteVec && styleVec) v[d] = noteVec[d] * 0.75 + styleVec[d] * 0.25;
        else v[d] = (noteVec || styleVec)[d];
      }
      var level = s.intensity ? byId(DATA.intensities, s.intensity).level : null;
      var intensity = level == null ? v[5] * 0.8 : level * 0.6 + v[5] * 0.4;
      var out = {};
      ['fresh', 'sweet', 'warm', 'floral', 'woody'].forEach(function (k, i) {
        out[k] = Math.round(v[i] * 100);
      });
      out.intensity = Math.round(intensity * 100);
      out.basis = noteVec ? 'notes' : 'style';
      return out;
    },

    topDims: function (p, count) {
      if (!p) return [];
      var words = { fresh: 'Fresh', sweet: 'Sweet', warm: 'Warm', floral: 'Floral', woody: 'Woody' };
      return Object.keys(words)
        .map(function (k, i) {
          return { k: k, v: p[k], i: i };
        })
        .sort(function (a, b) {
          return b.v - a.v || a.i - b.i;
        })
        .filter(function (x) {
          return x.v > 0;
        })
        .slice(0, count)
        .map(function (x) {
          return words[x.k];
        });
    },

    character: function (p) {
      return Engine.topDims(p, 2).join(' · ');
    },

    /* Two or three plain words: the two strongest dimensions plus the style's own word. */
    identity: function (s) {
      var p = Engine.profile(s);
      var words = Engine.topDims(p, 2);
      var st = style(s.styles[0]);
      var extra = s.intensity === 'intense' ? 'Bold' : st ? st.word : '';
      if (extra && words.indexOf(extra) === -1) words.push(extra);
      return words;
    },

    describe: function (s) {
      var picked = s.notes.map(note).filter(Boolean);
      var st = style(s.styles[0]);
      if (!picked.length) return st ? st.story : '';
      function tierLabels(t) {
        return picked.filter(function (n) { return n.tier === t; }).map(function (n) { return n.label; });
      }
      var top = tierLabels('top');
      var heart = tierLabels('heart');
      var base = tierLabels('base');
      var parts = [];
      if (top.length) parts.push('opens with ' + joinWords(top));
      if (heart.length) parts.push(top.length ? 'reveals ' + joinWords(heart) + ' at its heart' : 'is built around ' + joinWords(heart));
      if (base.length) parts.push((parts.length ? 'settles on ' : 'rests on ') + joinWords(base));
      var dims = Engine.topDims(Engine.profile(s), 2).map(function (w) { return w.toLowerCase(); });
      return 'A ' + dims.join(', ') + ' fragrance that ' + joinWords(parts) + '.';
    },

    /* Balance guidance. Advisory only, never blocks or removes a choice. */
    hints: function (s) {
      var out = [];
      var picked = s.notes.map(note).filter(Boolean);
      var tiers = {};
      picked.forEach(function (n) {
        tiers[n.tier] = (tiers[n.tier] || 0) + 1;
      });
      if (picked.length >= 2 && !tiers.base) {
        out.push('Tip: a base note such as a wood, musk or amber gives your fragrance depth.');
      }
      if (picked.length >= 3 && Object.keys(tiers).length === 1) {
        out.push('All your notes are ' + byId(DATA.tiers, picked[0].tier).short.toLowerCase() + ' notes. Mixing them gives a fuller shape.');
      } else if (picked.length >= 4) {
        var heavy = DATA.tiers.filter(function (t) { return (tiers[t.id] || 0) >= 4; })[0];
        if (heavy) out.push('Most of your notes are ' + heavy.short.toLowerCase() + ' notes. A note from another layer gives a fuller shape.');
      }
      for (var i = 0; i < picked.length; i++) {
        for (var j = i + 1; j < picked.length; j++) {
          var a = picked[i];
          var b = picked[j];
          if (a.family !== b.family && !Engine.paired(a.id, b.id) && Engine.harmony(a.family, b.family) === 0) {
            out.push(a.label + ' with ' + b.label + ' is a bold contrast. Our perfumer will balance it.');
          }
        }
      }
      return out;
    },

    /* Why the chosen notes work together (for the summary). */
    accords: function (s) {
      var out = [];
      var picked = s.notes.map(note).filter(Boolean);
      for (var i = 0; i < picked.length; i++) {
        for (var j = i + 1; j < picked.length; j++) {
          var a = picked[i];
          var b = picked[j];
          if (Engine.paired(a.id, b.id)) out.push(a.label + ' & ' + b.label + ': a classic pairing');
          else if (a.family !== b.family && Engine.harmony(a.family, b.family) === 2)
            out.push(a.label + ' & ' + b.label + ': ' + META.families[a.family].toLowerCase() + ' and ' + META.families[b.family].toLowerCase() + ' harmonise');
        }
      }
      return out;
    },

    intensityAdvice: function (s) {
      var picked = s.notes.map(note).filter(Boolean);
      if (!picked.length) return null;
      var strength = picked.reduce(function (t, n) { return t + n.profile[5]; }, 0) / picked.length;
      var fresh = picked.reduce(function (t, n) { return t + n.profile[0]; }, 0) / picked.length;
      if (strength >= 2.3) return { id: 'balanced', text: 'Your notes are naturally rich, so Balanced keeps them refined.' };
      if (strength <= 1.3 && fresh >= 2) return { id: 'intense', text: 'Your notes are light and airy. Choose Intense if you would like them more noticeable.' };
      return { id: 'balanced', text: 'Balanced suits most occasions.' };
    },

    /* Deterministic creation reference: the same choices always give the same code. */
    reference: function (s) {
      var canonical = [
        s.recipient,
        s.styles.slice().sort().join(','),
        s.notes.slice().sort().join(','),
        s.intensity,
        s.personalizationType,
        s.personalizationText.trim().toUpperCase()
      ].join('|');
      var h = 0x811c9dc5;
      for (var i = 0; i < canonical.length; i++) {
        h ^= canonical.charCodeAt(i);
        h = Math.imul(h, 0x01000193) >>> 0;
      }
      var alphabet = 'ABCDEFGHJKLMNPQRSTUVWXYZ23456789';
      var code = '';
      for (var k = 0; k < 6; k++) {
        code += alphabet.charAt(h % 32);
        h = Math.floor(h / 32);
      }
      return 'AS-' + code;
    },

    /* Scene colours: style palette, last-added note accent, intensity strength. */
    scene: function (s) {
      var st = style(s.styles[0]);
      var base = st ? st.scene : META.defaultScene;
      var out = {};
      Object.keys(base).forEach(function (k) {
        out[k] = base[k];
      });
      var last = note(s.notes[s.notes.length - 1]);
      if (last) out.accent = tone(last.family);
      var lv = s.intensity ? byId(DATA.intensities, s.intensity).level : 0.55;
      out.liquidAlpha = Math.min(1, base.liquidAlpha * (0.86 + lv * 0.26));
      out.beam = Math.min(1, base.beam * (0.8 + lv * 0.4));
      return out;
    },

    mood: function (s) {
      var a = style(s.styles[0]);
      return a ? { tint: a.mood.tint, ink: a.mood.ink, id: a.id } : null;
    }
  };

  /* ============================================================
     STATE
     ============================================================ */
  function createInitialState() {
    return {
      recipient: null,
      styles: [],
      notes: [],
      notesPickedUnder: {},
      intensity: null,
      personalizationType: 'signature',
      personalizationText: '',
      stepIndex: 0,
      profileOpen: false,
      exploreOpen: false
    };
  }

  var state = createInitialState();

  /* ============================================================
     STORAGE — survives refresh within the browser tab session
     ============================================================ */
  var Storage = {
    save: function () {
      try {
        window.sessionStorage.setItem(STORAGE_KEY, JSON.stringify(state));
      } catch (e) {
        /* storage unavailable: builder still works, just without restore */
      }
    },

    load: function () {
      var raw;
      try {
        raw = window.sessionStorage.getItem(STORAGE_KEY);
      } catch (e) {
        return null;
      }
      if (!raw) return null;
      try {
        var s = JSON.parse(raw);
        var clean = createInitialState();
        if (byId(DATA.recipients, s.recipient)) clean.recipient = s.recipient;
        clean.styles = (s.styles || []).filter(function (id) { return style(id); }).slice(0, DATA.limits.styles);
        clean.notes = (s.notes || []).filter(function (id) { return note(id); }).slice(0, DATA.limits.notes);
        clean.notes.forEach(function (id) {
          clean.notesPickedUnder[id] = (s.notesPickedUnder || {})[id] || stylesKey(clean.styles);
        });
        if (byId(DATA.intensities, s.intensity)) clean.intensity = s.intensity;
        clean.personalizationText = String(s.personalizationText || '').slice(0, DATA.limits.nameMax);
        clean.personalizationType = clean.personalizationText.trim() ? 'personalized' : 'signature';
        clean.exploreOpen = !!s.exploreOpen;
        clean.profileOpen = !!s.profileOpen;
        clean.stepIndex = Math.min(Math.max(0, s.stepIndex | 0), Navigation.maxReachable(clean));
        return clean;
      } catch (e) {
        return null;
      }
    },

    clear: function () {
      try {
        window.sessionStorage.removeItem(STORAGE_KEY);
      } catch (e) {
        /* ignore */
      }
    }
  };

  /* ============================================================
     VALIDATION
     ============================================================ */
  var Validation = {
    nameError: function (s) {
      var t = s.personalizationText.trim();
      if (!t) return '';
      if (!NAME_PATTERN.test(t)) return 'Please use letters, numbers, spaces and & \' . - only.';
      return '';
    },

    stepValid: function (s, stepId) {
      switch (stepId) {
        case 'you':
          return !!s.recipient;
        case 'style':
          return s.styles.length > 0 && s.styles.length <= DATA.limits.styles;
        case 'scent':
          return s.notes.length > 0 && s.notes.length <= DATA.limits.notes;
        case 'intensity':
          return !!s.intensity;
        case 'personalize':
          return !Validation.nameError(s);
        default:
          return true;
      }
    },

    canContinue: function () {
      var step = DATA.steps[state.stepIndex];
      return !!step && Validation.stepValid(state, step.id);
    },

    hint: function () {
      var step = DATA.steps[state.stepIndex];
      if (!step) return '';
      switch (step.id) {
        case 'you':
          return state.recipient ? '' : 'Choose who it is for.';
        case 'style':
          return state.styles.length ? '' : 'Choose the personality you like most.';
        case 'scent':
          return state.notes.length + ' of ' + DATA.limits.notes + ' notes selected';
        case 'intensity':
          return state.intensity ? '' : 'Choose how noticeable it should be.';
        case 'personalize':
          return Validation.nameError(state);
        default:
          return '';
      }
    }
  };

  /* ============================================================
     ORDER HOOKS — PREVIEW MODE
     Nothing here talks to the cart. getLineItemProperties() shows the shape a
     future cart integration would send once Al Sultan confirms product, price and fulfilment.
     ============================================================ */
  var OrderHooks = {
    getSnapshot: function () {
      return {
        reference: Engine.reference(state),
        recipient: state.recipient,
        styles: state.styles.slice(),
        notes: state.notes.slice(),
        intensity: state.intensity,
        personalizationType: state.personalizationType,
        personalizationText: state.personalizationText.trim(),
        profile: Engine.profile(state),
        identity: Engine.identity(state),
        description: Engine.describe(state),
        orderingEnabled: DATA.ordering.enabled
      };
    },

    /* What the store needs to prepare the perfume. No supplier codes or hidden materials. */
    getLineItemProperties: function () {
      var intensity = byId(DATA.intensities, state.intensity);
      var notes = DATA.tiers
        .map(function (t) {
          return state.notes
            .map(note)
            .filter(function (n) { return n && n.tier === t.id; })
            .map(function (n) { return n.label + ' (' + t.short.toLowerCase() + ')'; })
            .join(', ');
        })
        .filter(Boolean)
        .join(', ');
      var props = {
        'Size': DATA.ordering.size,
        'For': (byId(DATA.recipients, state.recipient) || {}).label || '',
        'Personality': labelsFor(state.styles, DATA.styles).join(', '),
        'Notes': notes,
        'Intensity': intensity ? intensity.label : ''
      };
      var name = state.personalizationText.trim();
      if (name) props['Perfume name'] = name;
      props['Creation reference'] = Engine.reference(state);
      return props;
    },

    /* Adds exactly one 50ml perfume with the customer's selections. Shopify sets the price. */
    createPerfume: function () {
      if (!DATA.ordering.enabled) {
        return Promise.resolve({ ok: false, reason: 'preview-mode', properties: OrderHooks.getLineItemProperties() });
      }
      var url = (window.routes && window.routes.cart_add_url) || '/cart/add';
      return fetch(url + '.js', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json', Accept: 'application/json' },
        credentials: 'same-origin',
        body: JSON.stringify({ items: [{ id: DATA.ordering.variantId, quantity: 1, properties: OrderHooks.getLineItemProperties() }] })
      }).then(function (res) {
        return res.json().then(function (body) {
          if (!res.ok) return { ok: false, reason: body.description || body.message || 'error' };
          return { ok: true, item: body.items ? body.items[0] : body };
        });
      }).catch(function () {
        return { ok: false, reason: 'network' };
      });
    }
  };

  /* ============================================================
     SCENE — real bottle photo layers + CSS lighting
     ============================================================ */
  var Scene = {
    assets: { glass: '', relief: '', fallback: '' },

    html: function (cls) {
      var a = this.assets;
      var bottleLayers =
        '<span class="pb-bottle__liquid"></span>' +
        '<img class="pb-bottle__relief" src="' + escapeHtml(a.relief) + '" alt="" width="389" height="820" decoding="async">' +
        '<img class="pb-bottle__glass" src="' + escapeHtml(a.glass) + '" alt="" width="389" height="820" decoding="async">';
      return (
        '<div class="pb-scene ' + (cls || '') + '" aria-hidden="true">' +
        '<span class="pb-scene__arch"></span><span class="pb-scene__glow"></span><span class="pb-scene__beam"></span>' +
        '<span class="pb-scene__plinth"><span class="pb-scene__plaque" data-pb-plaque></span></span>' +
        '<span class="pb-scene__shadow"></span><span class="pb-scene__cast"></span><span class="pb-scene__caustic"></span><span class="pb-scene__ripple"></span>' +
        '<span class="pb-bottle__reflection">' + bottleLayers + '</span>' +
        '<span class="pb-bottle" data-pb-bottle>' + bottleLayers +
        '<img class="pb-bottle__fallback" src="' + escapeHtml(a.fallback) + '" alt="" width="389" height="820" loading="lazy" decoding="async">' +
        '<span class="pb-bottle__sheen"></span></span>' +
        '</div>'
      );
    },

    apply: function (root) {
      var c = Engine.scene(state);
      var map = {
        '--pb-wall': c.wall,
        '--pb-wall-deep': c.wallDeep,
        '--pb-light': c.light,
        '--pb-liquid': c.liquid,
        '--pb-liquid-deep': c.liquidDeep,
        '--pb-liquid-glow': c.liquidGlow,
        '--pb-accent': c.accent,
        '--pb-liquid-alpha': String(Math.round(c.liquidAlpha * 100) / 100),
        '--pb-beam': String(Math.round(c.beam * 100) / 100)
      };
      Object.keys(map).forEach(function (k) {
        root.style.setProperty(k, map[k]);
      });
      var mood = Engine.mood(state);
      if (mood) {
        root.style.setProperty('--pb-mood-tint', mood.tint);
        root.style.setProperty('--pb-mood-ink', mood.ink);
        root.setAttribute('data-pb-mood', mood.id);
      } else {
        root.style.removeProperty('--pb-mood-tint');
        root.style.removeProperty('--pb-mood-ink');
        root.removeAttribute('data-pb-mood');
      }
      var name = state.personalizationText.trim();
      root.querySelectorAll('[data-pb-plaque]').forEach(function (el) {
        el.textContent = name ? name.toUpperCase() : 'AL SULTAN';
      });
    },

    /* A short light sweep through the glass and a ripple on the stone. */
    pulse: function (root) {
      if (prefersReducedMotion()) return;
      root.querySelectorAll('.pb-stage [data-pb-bottle], .pb-stage .pb-scene__ripple').forEach(function (el) {
        el.classList.remove('is-pulse');
        void el.offsetWidth;
        el.classList.add('is-pulse');
      });
    }
  };

  /* ============================================================
     UI RENDERING
     ============================================================ */
  var UI = {
    root: null,
    panel: null,
    stage: null,
    continueBtn: null,
    backBtn: null,
    hintEl: null,
    transitioning: false,
    renderToken: 0,
    autoTimer: null,

    init: function (root) {
      this.root = root;
      this.panel = root.querySelector('[data-pb-step-panel]');
      this.stage = root.querySelector('[data-pb-stage]');
      this.continueBtn = root.querySelector('[data-pb-continue]');
      this.backBtn = root.querySelector('[data-pb-back]');
      this.hintEl = root.querySelector('[data-pb-hint]');
      var variant = root.getAttribute('data-pb-variant');
      DATA.ordering.enabled = !!variant;
      DATA.ordering.variantId = variant ? Number(variant) : null;
      DATA.ordering.price = root.getAttribute('data-pb-price') || '';
      DATA.ordering.size = root.getAttribute('data-pb-size') || '50ml';
      Scene.assets = {
        glass: root.getAttribute('data-pb-glass') || '',
        relief: root.getAttribute('data-pb-relief') || '',
        fallback: root.getAttribute('data-pb-bottle') || ''
      };
      var stageScene = root.querySelector('[data-pb-stage-scene]');
      if (stageScene && !stageScene.firstChild) stageScene.innerHTML = Scene.html('pb-scene--stage');
    },

    cancelAuto: function () {
      if (this.autoTimer) {
        window.clearTimeout(this.autoTimer);
        this.autoTimer = null;
      }
      this.root.classList.remove('is-auto-advancing');
    },

    scheduleAuto: function (ms) {
      var self = this;
      this.cancelAuto();
      this.root.classList.add('is-auto-advancing');
      this.autoTimer = window.setTimeout(function () {
        self.autoTimer = null;
        self.root.classList.remove('is-auto-advancing');
        Navigation.next();
      }, ms);
    },

    profileBars: function (p) {
      return (
        '<dl class="pb-profile">' +
        DATA.personality
          .map(function (d) {
            var v = p ? p[d.key] : 0;
            return (
              '<div class="pb-profile__row">' +
              '<dt class="pb-profile__label">' + d.label + '</dt>' +
              '<dd class="pb-profile__value"><span class="pb-profile__track" aria-hidden="true"><span class="pb-profile__fill" style="--pb-v:' + v + '%"></span></span>' +
              '<span class="pb-profile__num">' + v + '<span class="visually-hidden"> out of 100</span></span></dd>' +
              '</div>'
            );
          })
          .join('') +
        '</dl>'
      );
    },

    /* Step 1 */
    recipientStep: function () {
      return (
        '<div class="pb-choices" role="group" aria-label="Who is this fragrance for">' +
        DATA.recipients
          .map(function (r) {
            var on = state.recipient === r.id;
            return (
              '<button type="button" class="pb-choice' + (on ? ' is-selected' : '') + '" data-pb-option="' + r.id + '" aria-pressed="' + on + '">' +
              '<span class="pb-choice__label">' + escapeHtml(r.label) + '</span>' +
              '<span class="pb-choice__detail">' + escapeHtml(r.detail) + '</span>' +
              '<span class="pb-check" aria-hidden="true"></span></button>'
            );
          })
          .join('') +
        '</div>'
      );
    },

    /* Step 2 */
    styleStep: function () {
      var chosen = style(state.styles[0]);
      var confirm =
        '<div class="pb-confirm' + (chosen ? ' is-visible' : '') + '" data-pb-confirm aria-live="polite">' +
        (chosen
          ? '<p class="pb-confirm__title">' + escapeHtml(chosen.short) + ', ' + escapeHtml(chosen.word.toLowerCase()) + '</p>' +
            '<p class="pb-confirm__story">' + escapeHtml(chosen.story) + '</p>' +
            '<p class="pb-confirm__next"><span class="pb-confirm__bar" aria-hidden="true"></span>Finding notes that suit you…</p>'
          : '') +
        '</div>';
      var html =
        confirm +
        '<div class="pb-personas" role="group" aria-label="Fragrance personality">' +
        DATA.styles
          .map(function (st) {
            var on = state.styles.indexOf(st.id) !== -1;
            var sc = st.scene;
            return (
              '<button type="button" class="pb-persona' + (on ? ' is-selected' : '') + '" data-pb-option="' + st.id + '" aria-pressed="' + on + '"' +
              ' style="--sw-a:' + sc.wall + ';--sw-b:' + sc.liquid + ';--sw-c:' + sc.liquidGlow + '">' +
              '<span class="pb-persona__swatch" aria-hidden="true"><span></span></span>' +
              '<span class="pb-persona__name">' + escapeHtml(st.short) + '</span>' +
              '<span class="pb-persona__detail">' + escapeHtml(st.detail) + '</span>' +
              '<span class="pb-check" aria-hidden="true"></span></button>'
            );
          })
          .join('') +
        '</div>';
      return html;
    },

    /* Step 3 */
    recCard: function (r) {
      var n = note(r.id);
      return (
        '<button type="button" class="pb-rec" data-pb-option="' + n.id + '" aria-pressed="false" style="--tone:' + tone(n.family) + '">' +
        '<span class="pb-rec__glyph">' + glyph(n.family) + '</span>' +
        '<span class="pb-rec__body">' +
        '<span class="pb-rec__name">' + escapeHtml(n.label) + '</span>' +
        '<span class="pb-rec__desc">' + escapeHtml(n.detail) + '</span>' +
        '<span class="pb-rec__why">' + escapeHtml(r.reasons[0] ? r.reasons[0].text : '') + '</span>' +
        '</span>' +
        '<span class="pb-rec__add" aria-hidden="true"><span>+</span></span>' +
        '</button>'
      );
    },

    tray: function () {
      var slots = '';
      for (var i = 0; i < DATA.limits.notes; i++) {
        var id = state.notes[i];
        var n = id && note(id);
        slots += n
          ? '<li><button type="button" class="pb-slot is-filled" data-pb-remove-note="' + n.id + '" style="--tone:' + tone(n.family) + '">' +
            glyph(n.family) + '<span class="pb-slot__name">' + escapeHtml(/^\S{11,}$/.test(n.label) ? n.label.slice(0, 5) + '\u00AD' + n.label.slice(5) : n.label) + '</span>' +
            '<span class="pb-slot__x" aria-hidden="true">×</span><span class="visually-hidden">, remove</span></button></li>'
          : '<li><span class="pb-slot" aria-hidden="true">Note ' + (i + 1) + '</span></li>';
      }
      var bal = Engine.balance(state);
      var balance = state.notes.length
        ? '<p class="pb-tray__balance">' +
          DATA.tiers.map(function (t) {
            return '<span class="pb-tray__tier' + (bal[t.id] ? ' is-on' : '') + '">' + t.short + ' <b>' + bal[t.id] + '</b></span>';
          }).join('') +
          '</p>'
        : '';
      return (
        '<div class="pb-tray" role="region" aria-label="Your notes">' +
        '<div class="pb-tray__head"><span class="pb-tray__title">Your notes</span>' +
        '<span class="pb-tray__count">' + state.notes.length + ' of ' + DATA.limits.notes + ' notes selected</span></div>' +
        '<ul class="pb-tray__slots">' + slots + '</ul>' + balance +
        '<p class="pb-tray__limit" data-pb-tray-limit hidden></p></div>'
      );
    },

    noteStep: function () {
      var self = this;
      var full = state.notes.length >= DATA.limits.notes;
      var html = this.tray();

      /* Notes kept from an earlier style: always explained, never removed */
      var currentKey = stylesKey(state.styles);
      var kept = state.notes.filter(function (id) {
        var definedNow = state.styles.some(function (sid) {
          return style(sid).notes.indexOf(id) !== -1;
        });
        return state.notesPickedUnder[id] && state.notesPickedUnder[id] !== currentKey && !definedNow;
      });
      var notice = kept.length
        ? labelsFor(kept, DATA.customerNotes).join(' and ') + (kept.length > 1 ? ' were' : ' was') + ' chosen with your earlier style and ' + (kept.length > 1 ? 'are' : 'is') + ' still in your blend.'
        : Engine.hints(state)[0] || '';
      if (notice) html += '<p class="pb-note-hint">' + escapeHtml(notice) + '</p>';

      if (full) {
        html +=
          '<div class="pb-complete"><p class="pb-complete__title">Your blend is complete</p>' +
          '<p class="pb-complete__text">' + escapeHtml(Engine.describe(state)) + '</p>' +
          '<p class="pb-complete__text">Tap a note above to swap it, or continue.</p></div>';
      } else {
        var recs = Engine.suggestions(state, DATA.limits.suggestions);
        html +=
          '<div class="pb-recs">' +
          '<h3 class="pb-recs__title">' + (state.notes.length ? 'Recommended next' : 'Recommended for you') + '</h3>' +
          (recs.length
            ? '<div class="pb-recs__list">' + recs.map(function (r) { return self.recCard(r); }).join('') + '</div>'
            : '<p class="pb-recs__empty">Explore the full collection below.</p>') +
          '</div>';
      }

      /* Everything else, organised and collapsed by default */
      var open = state.exploreOpen;
      html +=
        '<div class="pb-explore' + (open ? ' is-open' : '') + '">' +
        '<button type="button" class="pb-explore__toggle" data-pb-explore aria-expanded="' + open + '" aria-controls="pb-explore-panel">' +
        (open ? 'Hide extra notes' : 'Explore more notes') + ' <span class="pb-explore__count">(' + DATA.customerNotes.length + ')</span><span class="pb-explore__chev" aria-hidden="true"></span></button>' +
        '<div class="pb-explore__panel" id="pb-explore-panel"' + (open ? '' : ' hidden') + '>' +
        DATA.tiers
          .map(function (t) {
            var list = DATA.customerNotes.filter(function (n) { return n.tier === t.id; });
            return (
              '<div class="pb-explore__group"><h4 class="pb-explore__heading">' + t.title + '</h4><div class="pb-explore__chips" role="group" aria-label="' + t.title + '">' +
              list
                .map(function (n) {
                  var on = state.notes.indexOf(n.id) !== -1;
                  var dis = full && !on;
                  return (
                    '<button type="button" class="pb-chip' + (on ? ' is-selected' : '') + '" data-pb-option="' + n.id + '" aria-pressed="' + on + '"' +
                    (dis ? ' aria-disabled="true"' : '') + ' style="--tone:' + tone(n.family) + '">' +
                    '<span class="pb-chip__dot" aria-hidden="true"></span>' + escapeHtml(n.label) +
                    '<span class="visually-hidden">, ' + escapeHtml(n.detail) + '</span></button>'
                  );
                })
                .join('') +
              '</div></div>'
            );
          })
          .join('') +
        '</div></div>';
      return html;
    },

    /* Step 4 */
    intensityStep: function () {
      var advice = Engine.intensityAdvice(state);
      return (
        '<div class="pb-levels" role="radiogroup" aria-label="Intensity">' +
        DATA.intensities
          .map(function (it, i) {
            var on = state.intensity === it.id;
            return (
              '<button type="button" role="radio" class="pb-level' + (on ? ' is-selected' : '') + '" data-pb-option="' + it.id + '" aria-checked="' + on + '"' +
              ' tabindex="' + (on || (!state.intensity && i === 0) ? '0' : '-1') + '">' +
              '<span class="pb-level__meter" aria-hidden="true">' + [0, 1, 2].map(function (k) { return '<span class="' + (k <= i ? 'is-on' : '') + '"></span>'; }).join('') + '</span>' +
              '<span class="pb-level__label">' + it.label + '</span>' +
              '<span class="pb-level__detail">' + escapeHtml(it.detail) + '</span>' +
              (advice && advice.id === it.id ? '<span class="pb-level__badge">Suggested</span>' : '') +
              '</button>'
            );
          })
          .join('') +
        '</div>' +
        (advice ? '<p class="pb-advice"><span aria-hidden="true">✦</span> ' + escapeHtml(advice.text) + '</p>' : '')
      );
    },

    /* Step 5 */
    nameStep: function () {
      var err = Validation.nameError(state);
      var name = state.personalizationText.trim();
      return (
        '<div class="pb-name">' +
        '<label class="pb-name__label" for="pb-perfume-name">Your perfume name <span>(optional)</span></label>' +
        '<input id="pb-perfume-name" class="pb-name__input" type="text" maxlength="' + DATA.limits.nameMax + '" placeholder="e.g. Layla Nights" value="' +
        escapeHtml(state.personalizationText) + '" autocomplete="off" spellcheck="false" enterkeyhint="done" aria-describedby="pb-name-help pb-name-error"' +
        (err ? ' aria-invalid="true"' : '') + ' data-pb-name-input />' +
        '<p class="pb-name__help" id="pb-name-help"><span data-pb-name-count>' + state.personalizationText.length + '</span> / ' + DATA.limits.nameMax + '</p>' +
        '<p class="pb-name__error" id="pb-name-error" data-pb-name-error role="alert">' + escapeHtml(err) + '</p>' +
        '<div class="pb-namecard" aria-hidden="true">' +
        '<span class="pb-namecard__brand">AL SULTAN · ATELIER</span>' +
        '<span class="pb-namecard__name" data-pb-label-name>' + escapeHtml((name || 'Your Signature').toUpperCase()) + '</span>' +
        '<span class="pb-namecard__words">' + escapeHtml(Engine.identity(state).join(' · ')) + '</span>' +
        '</div>' +
        '<p class="pb-name__note">Your name appears on your creation. Personalised bottle labels will be confirmed by Al Sultan.</p>' +
        '</div>'
      );
    },

    /* Step 6 */
    revealStep: function () {
      var name = state.personalizationText.trim();
      var title = name ? name.toUpperCase() : 'YOUR SIGNATURE';
      var intensity = byId(DATA.intensities, state.intensity);
      var recipient = byId(DATA.recipients, state.recipient);
      var p = Engine.profile(state);
      var notesList = DATA.tiers
        .map(function (t) {
          return state.notes
            .map(note)
            .filter(function (n) { return n && n.tier === t.id; })
            .map(function (n) {
              return (
                '<li style="--tone:' + tone(n.family) + '">' + glyph(n.family) +
                '<span class="pb-reveal__note">' + escapeHtml(n.label) + '</span><span class="pb-reveal__tier">' + t.short + '</span></li>'
              );
            })
            .join('');
        })
        .join('');
      function row(label, value, stepId) {
        return (
          '<div><dt>' + label + '</dt><dd>' + value + '</dd>' +
          '<button type="button" class="pb-review__change" data-pb-goto="' + stepId + '">Change<span class="visually-hidden"> ' + label + '</span></button></div>'
        );
      }
      var profileOpen = state.profileOpen;
      return (
        '<div class="pb-reveal">' +
        '<div class="pb-reveal__visual">' + Scene.html('pb-scene--reveal') + '<p class="pb-reveal__caption">Liquid colour is illustrative.</p></div>' +
        '<div class="pb-reveal__card">' +
        '<p class="pb-reveal__kicker">Your signature scent</p>' +
        '<h2 class="pb-reveal__title" tabindex="-1" data-pb-focus>' + escapeHtml(title) + '</h2>' +
        '<p class="pb-reveal__words">' + escapeHtml(Engine.identity(state).join(' · ')) + '</p>' +
        '<p class="pb-reveal__desc">' + escapeHtml(Engine.describe(state)) + '</p>' +
        '<ul class="pb-reveal__notes' + (state.notes.length > 3 ? ' pb-reveal__notes--many' : '') + '" aria-label="Your notes">' + notesList + '</ul>' +
        '<p class="pb-reveal__intensity">' + (intensity ? escapeHtml(intensity.label) + ' intensity · ' + escapeHtml(intensity.detail) : '') + '</p>' +
        '<div class="pb-disclosure">' +
        '<button type="button" class="pb-disclosure__toggle" data-pb-profile-local aria-expanded="' + profileOpen + '" aria-controls="pb-reveal-profile">Explore your scent profile<span class="pb-explore__chev" aria-hidden="true"></span></button>' +
        '<div id="pb-reveal-profile"' + (profileOpen ? '' : ' hidden') + '>' + this.profileBars(p) + '</div></div>' +
        '<dl class="pb-review__meta">' +
        row('For', escapeHtml(recipient ? recipient.label : '—'), 'you') +
        row('Personality', escapeHtml(labelsFor(state.styles, DATA.styles).join(' · ') || '—'), 'style') +
        row('Notes', escapeHtml(labelsFor(state.notes, DATA.customerNotes).join(' · ') || '—'), 'scent') +
        row('Intensity', escapeHtml(intensity ? intensity.label : '—'), 'intensity') +
        row('Name', escapeHtml(name || 'Al Sultan Signature'), 'personalize') +
        '</dl>' +
        '<p class="pb-review__ref">Creation reference <strong>' + Engine.reference(state) + '</strong></p>' +
        (DATA.ordering.enabled
          ? '<p class="pb-price"><span class="pb-price__size">' + escapeHtml(DATA.ordering.size) + '</span><span class="pb-price__amount">' + escapeHtml(DATA.ordering.price) + '</span></p>'
          : '') +
        '<div class="pb-review__actions">' +
        (DATA.ordering.enabled
          ? '<button type="button" class="pb-review__create" data-pb-create>Add to cart · ' + escapeHtml(DATA.ordering.price) + '</button>'
          : '<button type="button" class="pb-review__create" disabled aria-describedby="pb-preview-note">Ordering opens soon</button>') +
        '<button type="button" class="pb-review__edit" data-pb-restart>Start a new creation</button>' +
        '</div>' +
        (DATA.ordering.enabled
          ? '<p class="pb-review__note" data-pb-cart-status role="status">Your selections are saved with your order.</p>'
          : '<p class="pb-review__note" id="pb-preview-note"><span class="pb-review__badge">Preview</span> Bottle size, price and delivery are being finalised, so nothing is added to your cart or charged.</p>') +
        '</div></div>'
      );
    },

    stepCopy: function (stepId) {
      var st = style(state.styles[0]);
      var map = {
        you: { heading: 'Who is this fragrance for?', support: '' },
        style: { heading: 'Choose a personality', support: 'Pick the mood you love most. Watch the bottle respond.' },
        scent: {
          heading: st ? "Let's build your " + st.short.toLowerCase() + ' fragrance' : "Let's build your fragrance",
          support: st ? 'These notes pair beautifully with your chosen style. Choose up to ' + DATA.numberWords[DATA.limits.notes] + '.' : 'Choose up to ' + DATA.numberWords[DATA.limits.notes] + ' notes.'
        },
        intensity: { heading: 'How noticeable should it be?', support: '' },
        personalize: { heading: 'Name your creation', support: 'Optional. Give your fragrance a name of its own.' },
        perfume: { heading: '', support: '' }
      };
      return map[stepId] || { heading: '', support: '' };
    },

    buildStepHtml: function () {
      var step = DATA.steps[state.stepIndex];
      if (!step) return '';
      var copy = this.stepCopy(step.id);
      var body = {
        you: this.recipientStep,
        style: this.styleStep,
        scent: this.noteStep,
        intensity: this.intensityStep,
        personalize: this.nameStep,
        perfume: this.revealStep
      }[step.id].call(this);
      var header =
        step.id === 'perfume'
          ? ''
          : '<header class="pb-step__header">' +
            '<h2 class="pb-step__heading" tabindex="-1" data-pb-focus>' + escapeHtml(copy.heading) + '</h2>' +
            (copy.support ? '<p class="pb-step__support">' + escapeHtml(copy.support) + '</p>' : '') +
            '</header>';
      return (
        '<div class="pb-step__content' + (step.id === 'perfume' ? ' pb-step__content--payoff' : '') + '" data-pb-step-id="' + step.id + '">' +
        header + '<div class="pb-step__body">' + body + '</div></div>'
      );
    },

    /* direction: 'forward' | 'back' | null (re-render in place) */
    renderStep: function (direction, focusKey) {
      var self = this;
      if (!this.panel) return;
      var html = this.buildStepHtml();
      var existing = this.panel.querySelector('.pb-step__content');
      var token = ++this.renderToken;
      Storage.save();

      if (!existing || prefersReducedMotion() || !direction) {
        this.transitioning = false;
        this.root.classList.remove('is-journey-advancing');
        this.panel.innerHTML = html;
        this.afterRender(direction, focusKey);
        return;
      }

      this.transitioning = true;
      existing.classList.remove('is-enter', 'is-enter-back', 'pb-step__content--payoff');
      existing.classList.add(direction === 'back' ? 'is-exit-back' : 'is-exit');
      this.root.classList.add('is-journey-advancing');
      this.updateChrome();

      window.setTimeout(function () {
        if (token !== self.renderToken) return;
        self.panel.innerHTML = html;
        var next = self.panel.querySelector('.pb-step__content');
        if (next && next.getAttribute('data-pb-step-id') !== 'perfume') {
          next.classList.add(direction === 'back' ? 'is-enter-back' : 'is-enter');
        }
        self.afterRender(direction, focusKey);
        window.setTimeout(function () {
          if (token !== self.renderToken) return;
          self.root.classList.remove('is-journey-advancing');
          self.transitioning = false;
          self.updateChrome();
        }, MOTION_ENTER_MS);
      }, MOTION_EXIT_MS);
    },

    afterRender: function (direction, focusKey) {
      this.updateChrome();
      this.updateStage();
      if (direction) {
        this.revealStepTop();
        var heading = this.panel.querySelector('[data-pb-focus]');
        if (heading) heading.focus({ preventScroll: true });
      } else if (focusKey) {
        var target =
          this.panel.querySelector('.pb-explore__chips [data-pb-option="' + focusKey + '"]') ||
          this.panel.querySelector('[data-pb-option="' + focusKey + '"]') ||
          this.panel.querySelector('[data-pb-remove-note="' + focusKey + '"]') ||
          this.panel.querySelector(focusKey === 'explore' ? '[data-pb-explore]' : '[data-pb-focus]');
        if (focusKey === 'tray') target = this.panel.querySelector('[data-pb-remove-note]') || this.panel.querySelector('.pb-rec') || target;
        if (target) target.focus({ preventScroll: true });
      }
    },

    revealStepTop: function () {
      var anchor = this.root.querySelector('[data-pb-shell-top]');
      if (!anchor) return;
      var top = anchor.getBoundingClientRect().top;
      if (top < 0 || top > window.innerHeight * 0.5) {
        anchor.scrollIntoView({ behavior: prefersReducedMotion() ? 'auto' : 'smooth', block: 'start' });
      }
    },

    updateStage: function () {
      var root = this.root;
      var step = DATA.steps[state.stepIndex];
      Scene.apply(root);
      root.setAttribute('data-pb-step', step ? step.id : '');
      if (!this.stage) return;

      var words = Engine.identity(state);
      var wordsEl = this.stage.querySelector('[data-pb-words]');
      var kicker = this.stage.querySelector('[data-pb-kicker]');
      var desc = this.stage.querySelector('[data-pb-desc]');
      var notesEl = this.stage.querySelector('[data-pb-stage-notes]');
      if (kicker) kicker.textContent = words.length ? 'Your fragrance is becoming…' : 'Your fragrance begins here';
      if (wordsEl) wordsEl.textContent = words.length ? words.join(' · ') : 'Your bottle awaits';
      if (desc) desc.textContent = Engine.describe(state);
      if (notesEl) {
        notesEl.innerHTML = state.notes
          .map(function (id) {
            var n = note(id);
            return '<li style="--tone:' + tone(n.family) + '">' + glyph(n.family) + escapeHtml(n.label) + '</li>';
          })
          .join('');
        notesEl.hidden = !state.notes.length;
        notesEl.classList.toggle('pb-stage__notes--many', state.notes.length > 3);
      }

      var p = Engine.profile(state);
      var toggle = this.stage.querySelector('[data-pb-profile-toggle]');
      var profileEl = this.stage.querySelector('[data-pb-profile]');
      if (profileEl) {
        if (!profileEl.querySelector('.pb-profile')) profileEl.innerHTML = this.profileBars(null);
        var fills = profileEl.querySelectorAll('.pb-profile__fill');
        var nums = profileEl.querySelectorAll('.pb-profile__num');
        DATA.personality.forEach(function (d, i) {
          var v = p ? p[d.key] : 0;
          fills[i].style.setProperty('--pb-v', v + '%');
          nums[i].innerHTML = v + '<span class="visually-hidden"> out of 100</span>';
        });
        profileEl.hidden = !(state.profileOpen && p);
      }
      if (toggle) {
        toggle.hidden = !p;
        toggle.setAttribute('aria-expanded', state.profileOpen ? 'true' : 'false');
      }
    },

    updateChrome: function () {
      var step = DATA.steps[state.stepIndex];
      if (!step) return;
      var idx = state.stepIndex;
      var total = DATA.steps.length;
      var reachable = Navigation.maxReachable(state);
      this.root.querySelectorAll('[data-journey]').forEach(function (el) {
        var i = DATA.steps.map(function (s) { return s.id; }).indexOf(el.getAttribute('data-journey'));
        el.classList.toggle('is-active', i === idx);
        el.classList.toggle('is-complete', i < idx);
        var btn = el.querySelector('button');
        if (btn) {
          btn.disabled = i > reachable || i === idx;
          if (i === idx) btn.setAttribute('aria-current', 'step');
          else btn.removeAttribute('aria-current');
        }
      });
      var countEl = this.root.querySelector('[data-pb-mobile-count]');
      var labelEl = this.root.querySelector('[data-pb-mobile-label]');
      var fillEl = this.root.querySelector('[data-pb-mobile-fill]');
      if (countEl) countEl.textContent = 'Step ' + (idx + 1) + ' of ' + total;
      if (labelEl) labelEl.textContent = step.label;
      if (fillEl) fillEl.style.width = ((idx + 1) / total) * 100 + '%';

      var actions = this.root.querySelector('[data-pb-actions]');
      if (actions) actions.hidden = step.id === 'perfume';
      if (this.backBtn) this.backBtn.disabled = idx === 0 || this.transitioning;
      if (this.continueBtn) {
        this.continueBtn.disabled = !Validation.canContinue() || this.transitioning;
        var label = this.continueBtn.querySelector('[data-pb-continue-label]');
        if (label) label.textContent = step.cta || 'Continue';
      }
      if (this.hintEl) {
        var hint = Validation.hint();
        if (this.hintEl.textContent !== hint) this.hintEl.textContent = hint;
      }
    },

    /* Event delegation: one listener per root, survives re-renders. */
    bindEvents: function () {
      var self = this;
      this.panel.addEventListener('click', function (evt) {
        var t = evt.target.closest('button');
        if (!t || !self.panel.contains(t)) return;
        /* evt.detail is 0 for keyboard activation: keyboard users are never auto-advanced */
        var pointer = evt.detail > 0;
        if (t.hasAttribute('data-pb-option')) {
          if (t.getAttribute('aria-disabled') === 'true') {
            self.limitReached();
            return;
          }
          self.select(DATA.steps[state.stepIndex].id, t.getAttribute('data-pb-option'), pointer);
        } else if (t.hasAttribute('data-pb-remove-note')) {
          var id = t.getAttribute('data-pb-remove-note');
          var removeNote = function () {
            self.toggleMulti('notes', id, DATA.limits.notes);
            self.announce((note(id) || {}).label + ' removed. ' + self.notesCount());
            self.renderStep(null, 'tray');
          };
          if (prefersReducedMotion()) {
            removeNote();
          } else {
            t.classList.add('is-leaving');
            t.disabled = true;
            window.setTimeout(removeNote, 200);
          }
        } else if (t.hasAttribute('data-pb-explore')) {
          state.exploreOpen = !state.exploreOpen;
          self.renderStep(null, 'explore');
        } else if (t.hasAttribute('data-pb-profile-local')) {
          state.profileOpen = !state.profileOpen;
          t.setAttribute('aria-expanded', String(state.profileOpen));
          var panel = self.panel.querySelector('#pb-reveal-profile');
          if (panel) panel.hidden = !state.profileOpen;
          Storage.save();
        } else if (t.hasAttribute('data-pb-goto')) {
          Navigation.goTo(DATA.steps.map(function (s) { return s.id; }).indexOf(t.getAttribute('data-pb-goto')), true);
        } else if (t.hasAttribute('data-pb-restart')) {
          Navigation.restart();
        } else if (t.hasAttribute('data-pb-create')) {
          self.addToCart(t);
        }
      });

      /* Arrow keys move within the intensity radio group */
      this.panel.addEventListener('keydown', function (evt) {
        var radio = evt.target.closest('[role="radio"]');
        if (radio && /Arrow(Left|Right|Up|Down)/.test(evt.key)) {
          evt.preventDefault();
          var all = Array.prototype.slice.call(self.panel.querySelectorAll('[role="radio"]'));
          var i = all.indexOf(radio) + (/Right|Down/.test(evt.key) ? 1 : -1);
          var nextEl = all[(i + all.length) % all.length];
          self.select('intensity', nextEl.getAttribute('data-pb-option'), false);
          return;
        }
        if (evt.key === 'Enter' && evt.target.closest('[data-pb-name-input]')) {
          evt.preventDefault();
          Navigation.next();
        }
      });

      this.panel.addEventListener('input', function (evt) {
        var input = evt.target.closest('[data-pb-name-input]');
        if (!input) return;
        state.personalizationText = input.value.slice(0, DATA.limits.nameMax);
        state.personalizationType = state.personalizationText.trim() ? 'personalized' : 'signature';
        var err = Validation.nameError(state);
        input.setAttribute('aria-invalid', err ? 'true' : 'false');
        var errEl = self.panel.querySelector('[data-pb-name-error]');
        if (errEl) errEl.textContent = err;
        var count = self.panel.querySelector('[data-pb-name-count]');
        if (count) count.textContent = state.personalizationText.length;
        var label = self.panel.querySelector('[data-pb-label-name]');
        if (label) label.textContent = (state.personalizationText.trim() || 'Your Signature').toUpperCase();
        Scene.apply(self.root);
        Storage.save();
        self.updateChrome();
      });

      if (this.stage) {
        var toggle = this.stage.querySelector('[data-pb-profile-toggle]');
        if (toggle) {
          toggle.addEventListener('click', function () {
            state.profileOpen = !state.profileOpen;
            self.updateStage();
            Storage.save();
          });
        }
      }

      this.root.querySelectorAll('[data-journey] button').forEach(function (btn) {
        btn.addEventListener('click', function () {
          var key = btn.closest('[data-journey]').getAttribute('data-journey');
          Navigation.goTo(DATA.steps.map(function (s) { return s.id; }).indexOf(key), true);
        });
      });
    },

    addToCart: function (btn) {
      if (btn.getAttribute('aria-busy') === 'true') return;
      var status = this.panel.querySelector('[data-pb-cart-status]');
      var label = btn.textContent;
      btn.setAttribute('aria-busy', 'true');
      btn.disabled = true;
      btn.textContent = 'Adding to cart…';
      OrderHooks.createPerfume().then(function (r) {
        if (r.ok) {
          btn.textContent = 'Added. Opening your cart…';
          Storage.clear();
          window.location.href = (window.routes && window.routes.cart_url) || '/cart';
          return;
        }
        btn.removeAttribute('aria-busy');
        btn.disabled = false;
        btn.textContent = label;
        if (status) {
          status.textContent =
            r.reason === 'network'
              ? 'We could not reach the cart. Please check your connection and try again.'
              : 'This perfume could not be added to your cart: ' + r.reason;
        }
      });
    },

    notesCount: function () {
      return state.notes.length + ' of ' + DATA.limits.notes + ' notes selected.';
    },

    /* A seventh note: say so visibly in the tray and to screen readers; nothing is added or removed. */
    limitReached: function () {
      var msg = 'You have chosen ' + DATA.numberWords[DATA.limits.notes] + ' notes, the maximum. Tap a note in your blend to remove it, then choose another.';
      var tray = this.panel.querySelector('.pb-tray');
      var el = this.panel.querySelector('[data-pb-tray-limit]');
      if (el) {
        el.textContent = msg;
        el.hidden = false;
      }
      if (tray && !prefersReducedMotion()) {
        tray.classList.remove('is-limit');
        void tray.offsetWidth;
        tray.classList.add('is-limit');
      }
      if (tray) tray.scrollIntoView({ behavior: prefersReducedMotion() ? 'auto' : 'smooth', block: 'nearest' });
      this.announce(msg);
    },

    announce: function (msg) {
      var live = this.root.querySelector('[data-pb-announce]');
      if (!live) return;
      live.textContent = '';
      window.setTimeout(function () {
        live.textContent = msg;
      }, 30);
    },

    select: function (stepId, id, pointer) {
      this.cancelAuto();
      switch (stepId) {
        case 'you':
          state.recipient = id;
          this.renderStep(null, id);
          if (pointer) this.scheduleAuto(AUTO_ADVANCE_RECIPIENT_MS);
          return;
        case 'style':
          /* One personality at a time; notes chosen earlier are kept and explained */
          state.styles = [id];
          this.renderStep(null, id);
          this.announce(style(id).short + ' chosen. ' + style(id).story);
          if (pointer) {
            /* bring the lit bottle and the confirmation into view, then move on */
            var anchor = this.root.querySelector('[data-pb-shell-top]');
            if (anchor) anchor.scrollIntoView({ behavior: prefersReducedMotion() ? 'auto' : 'smooth', block: 'start' });
            this.scheduleAuto(AUTO_ADVANCE_STYLE_MS);
          }
          return;
        case 'scent':
          var had = state.notes.indexOf(id) !== -1;
          this.toggleMulti('notes', id, DATA.limits.notes);
          if (!had && state.notes.indexOf(id) !== -1) {
            state.notesPickedUnder[id] = stylesKey(state.styles);
            Scene.pulse(this.root);
            this.announce((note(id) || {}).label + ' added. ' + this.notesCount());
          } else if (had) {
            this.announce((note(id) || {}).label + ' removed. ' + this.notesCount());
          }
          this.renderStep(null, this.panel.querySelector('.pb-explore__chips [data-pb-option="' + id + '"]') && state.exploreOpen ? id : 'tray');
          return;
        case 'intensity':
          state.intensity = id;
          this.renderStep(null, id);
          return;
      }
    },

    toggleMulti: function (key, id, limit) {
      var list = state[key];
      var idx = list.indexOf(id);
      if (idx !== -1) {
        list.splice(idx, 1);
        if (key === 'notes') delete state.notesPickedUnder[id];
      } else if (list.length < limit) {
        list.push(id);
      }
    }
  };

  /* ============================================================
     NAVIGATION — browser back/forward walks the steps
     ============================================================ */
  var Navigation = {
    root: null,

    maxReachable: function (s) {
      for (var i = 0; i < DATA.steps.length - 1; i++) {
        if (!Validation.stepValid(s, DATA.steps[i].id)) return i;
      }
      return DATA.steps.length - 1;
    },

    showShell: function () {
      var intro = this.root.querySelector('[data-pb-intro]');
      var shell = this.root.querySelector('[data-pb-shell]');
      if (intro) intro.hidden = true;
      if (shell && shell.hidden) {
        shell.hidden = false;
        shell.classList.add('is-active');
      }
      this.root.classList.add('is-building');
    },

    pushHistory: function (replace) {
      try {
        var data = Object.assign({}, window.history.state || {}, { pbStep: state.stepIndex });
        if (replace) window.history.replaceState(data, '');
        else window.history.pushState(data, '');
      } catch (e) {
        /* history unavailable */
      }
    },

    restart: function () {
      UI.cancelAuto();
      state = createInitialState();
      this.pushHistory(false);
      UI.renderStep('back');
    },

    goTo: function (index, push) {
      if (index < 0 || UI.transitioning) return;
      UI.cancelAuto();
      index = Math.min(index, this.maxReachable(state));
      if (index === state.stepIndex && this.root.querySelector('.pb-step__content')) return;
      var dir = index < state.stepIndex ? 'back' : 'forward';
      state.stepIndex = index;
      if (push) this.pushHistory(false);
      UI.renderStep(dir);
    },

    next: function () {
      if (!Validation.canContinue() || UI.transitioning) return;
      if (state.stepIndex < DATA.steps.length - 1) this.goTo(state.stepIndex + 1, true);
    },

    back: function () {
      UI.cancelAuto();
      if (UI.transitioning || state.stepIndex === 0) return;
      /* Use the browser history when we created the entry, so Back stays in sync. */
      if (window.history.state && typeof window.history.state.pbStep === 'number' && window.history.state.pbStep === state.stepIndex && state.stepIndex > 0) {
        window.history.back();
      } else {
        this.goTo(state.stepIndex - 1, false);
      }
    },

    onPopState: function (evt) {
      var s = evt.state;
      UI.cancelAuto();
      if (s && typeof s.pbStep === 'number') {
        this.showShell();
        UI.transitioning = false;
        var target = Math.min(s.pbStep, this.maxReachable(state));
        var dir = target < state.stepIndex ? 'back' : 'forward';
        state.stepIndex = target;
        UI.renderStep(dir);
      } else {
        /* an entry without a step (before the builder opened): show step 1 */
        this.showShell();
        UI.transitioning = false;
        state.stepIndex = 0;
        UI.renderStep('back');
      }
    }
  };

  /* ============================================================
     BOOT
     ============================================================ */
  var popstateBound = false;

  function boot(root) {
    if (!root || root.dataset.pbReady) return;
    root.dataset.pbReady = 'true';
    UI.init(root);
    Navigation.root = root;
    UI.bindEvents();

    var saved = Storage.load();
    if (saved) state = saved;

    var continueBtn = root.querySelector('[data-pb-continue]');
    if (continueBtn) continueBtn.addEventListener('click', function () { Navigation.next(); });
    var backBtn = root.querySelector('[data-pb-back]');
    if (backBtn) backBtn.addEventListener('click', function () { Navigation.back(); });

    if (!popstateBound) {
      popstateBound = true;
      window.addEventListener('popstate', function (evt) {
        Navigation.onPopState(evt);
      });
    }

    /* No separate introduction: open straight on the builder.
       A refresh (history entry still carries pbStep) reopens that step; a new visit starts at step 1. */
    var hs = window.history.state;
    if (saved && hs && typeof hs.pbStep === 'number') {
      state.stepIndex = Math.min(hs.pbStep, Navigation.maxReachable(state));
    } else {
      state = createInitialState();
      Storage.clear();
    }
    Navigation.showShell();
    Navigation.pushHistory(true);
    UI.renderStep(null);

    root._perfumeBuilder = {
      getState: function () { return OrderHooks.getSnapshot(); },
      getData: function () { return DATA; },
      engine: Engine,
      hooks: OrderHooks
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
    var section = event.target && event.target.querySelector ? event.target.querySelector('[data-perfume-builder]') : null;
    if (section) boot(section);
  });
})();
