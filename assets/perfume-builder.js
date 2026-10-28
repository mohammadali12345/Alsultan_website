/**
 * Al Sultan — Perfume Builder (atelier)
 * Modules: DATA · ENGINE · STATE · STORAGE · VALIDATION · ORDER HOOKS · UI · NAVIGATION · BOOT
 *
 * Collects a customer scent *profile*, not a chemical formula.
 * Note metadata lives in perfume-builder-notes.js (window.AlSultanPerfumeNotes).
 * Ordering stays in PREVIEW MODE: nothing is added to the cart and no price is invented.
 */
(function () {
  'use strict';

  var META = window.AlSultanPerfumeNotes;
  if (!META) return;

  var MOTION_EXIT_MS = 180;
  var MOTION_ENTER_MS = 280;
  var STORAGE_KEY = 'alsultan-perfume-builder:v2';

  /* ============================================================
     DATA — journey config (notes and styles come from META)
     ============================================================ */
  var DATA = {
    customerNotes: META.notes,
    styles: META.styles,

    recipients: [
      { id: 'her', label: 'For Her', detail: 'Elegant · expressive · personal' },
      { id: 'him', label: 'For Him', detail: 'Confident · refined · distinctive' },
      { id: 'unisex', label: 'Unisex', detail: 'Designed beyond labels' }
    ],

    intensities: [
      { id: 'soft', label: 'Soft', detail: 'Subtle · close to the skin', level: 0.25 },
      { id: 'balanced', label: 'Balanced', detail: 'Present · versatile · refined', level: 0.55 },
      { id: 'intense', label: 'Intense', detail: 'Rich · expressive · powerful', level: 0.9 }
    ],

    tiers: [
      { id: 'top', title: 'Opening Note', desc: 'Bright, fresh, immediate: the first impression', short: 'Opening' },
      { id: 'heart', title: 'Heart Note', desc: 'The character and soul of your fragrance', short: 'Heart' },
      { id: 'base', title: 'Base Note', desc: 'The lasting dry-down: warm, deep, grounding', short: 'Base' }
    ],

    personality: [
      { key: 'fresh', label: 'Freshness' },
      { key: 'sweet', label: 'Sweetness' },
      { key: 'warm', label: 'Warmth' },
      { key: 'floral', label: 'Floral' },
      { key: 'woody', label: 'Woody' },
      { key: 'intensity', label: 'Intensity' }
    ],

    /* Commercial switch. Stays false until product, price and fulfilment are confirmed. */
    ordering: { enabled: false },

    limits: { styles: 2, notes: 3, nameMax: 18 },

    steps: [
      { id: 'you', label: 'You' },
      { id: 'style', label: 'Your Style' },
      { id: 'scent', label: 'Your Scent' },
      { id: 'intensity', label: 'Intensity' },
      { id: 'personalize', label: 'Personalize' },
      { id: 'perfume', label: 'Your Perfume' }
    ]
  };

  var NAME_PATTERN = /^[\p{L}\p{M}\p{N} &'.\-]*$/u;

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

  function labelsFor(ids, list) {
    return ids
      .map(function (id) {
        var item = byId(list, id);
        return item ? item.label : '';
      })
      .filter(Boolean);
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

  function pad2(n) {
    return n < 10 ? '0' + n : String(n);
  }

  function stylesKey(styles) {
    return styles.slice().sort().join('+');
  }

  /* ============================================================
     ENGINE — deterministic, explainable recommendations
     Rules (see docs/perfume-builder/README.md):
       +3  the note defines a chosen style
       +2  classic pairing with a chosen note (PAIRINGS, either direction)
       +1  its family harmonises (level 2) with a chosen note's family
       +1  it fills a tier (opening / heart / base) the blend is missing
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

    scoreNote: function (s, id) {
      var n = note(id);
      var score = 0;
      var reasons = [];
      s.styles.forEach(function (styleId) {
        var style = byId(DATA.styles, styleId);
        if (style && style.notes.indexOf(id) !== -1) {
          score += 3;
          reasons.push({ w: 3, text: 'Defines ' + style.label });
        }
      });
      var tiers = {};
      s.notes.forEach(function (selId) {
        var sel = note(selId);
        if (!sel) return;
        tiers[sel.tier] = true;
        if (Engine.paired(selId, id)) {
          score += 2;
          reasons.push({ w: 2, text: 'Classic pairing with ' + sel.label });
        } else if (sel.family !== n.family && Engine.harmony(sel.family, n.family) === 2) {
          score += 1;
          reasons.push({ w: 1, text: META.families[n.family] + ' harmonises with ' + sel.label });
        }
      });
      if (s.notes.length && !tiers[n.tier]) {
        score += 1;
        reasons.push({
          w: 1,
          text: n.tier === 'base' ? 'Gives your blend a lasting base' : n.tier === 'top' ? 'Adds a bright opening' : 'Adds a heart to your blend'
        });
      }
      reasons.sort(function (a, b) {
        return b.w - a.w;
      });
      return { id: id, score: score, reasons: reasons, recommended: score >= 3 };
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
      var styleObjs = s.styles.map(function (id) {
        return byId(DATA.styles, id);
      }).filter(Boolean);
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

    character: function (p) {
      if (!p) return '';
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
        .slice(0, 2)
        .map(function (x) {
          return words[x.k];
        })
        .join(' · ');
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
        out.push('No base note yet. Woods, musk or amber help your fragrance last on the skin.');
      }
      if (picked.length === 3 && Object.keys(tiers).length === 1) {
        out.push('All three notes sit in the ' + byId(DATA.tiers, picked[0].tier).short.toLowerCase() + '. Mixing tiers gives a fuller shape.');
      }
      for (var i = 0; i < picked.length; i++) {
        for (var j = i + 1; j < picked.length; j++) {
          var a = picked[i];
          var b = picked[j];
          if (a.family !== b.family && !Engine.paired(a.id, b.id) && Engine.harmony(a.family, b.family) === 0) {
            out.push('Bold contrast: ' + a.label + ' with ' + b.label + ' is unexpected. Our perfumer will balance it.');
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
      if (strength >= 2.3) return { id: 'balanced', text: 'Your notes are naturally rich. Balanced lets them project without overwhelming.' };
      if (strength <= 1.3 && fresh >= 2) return { id: 'intense', text: 'Fresh notes are lighter and fade sooner. Intense helps them last.' };
      return { id: 'balanced', text: 'Your blend is versatile. Balanced suits everyday wear.' };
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

    mood: function (s) {
      var a = byId(DATA.styles, s.styles[0]);
      var b = byId(DATA.styles, s.styles[1]) || a;
      return a ? { a: a.mood, b: b.mood, id: a.id } : null;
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
      profileOpen: false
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
        clean.styles = (s.styles || []).filter(function (id) { return byId(DATA.styles, id); }).slice(0, DATA.limits.styles);
        clean.notes = (s.notes || []).filter(function (id) { return note(id); }).slice(0, DATA.limits.notes);
        clean.notes.forEach(function (id) {
          clean.notesPickedUnder[id] = (s.notesPickedUnder || {})[id] || stylesKey(clean.styles);
        });
        if (byId(DATA.intensities, s.intensity)) clean.intensity = s.intensity;
        if (s.personalizationType === 'personalized') clean.personalizationType = 'personalized';
        clean.personalizationText = String(s.personalizationText || '').slice(0, DATA.limits.nameMax);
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
    },

    hasProgress: function (s) {
      return !!(s && (s.recipient || s.styles.length || s.notes.length));
    }
  };

  /* ============================================================
     VALIDATION
     ============================================================ */
  var Validation = {
    nameError: function (s) {
      if (s.personalizationType !== 'personalized') return '';
      var t = s.personalizationText.trim();
      if (!t) return 'Enter a name for your perfume, or choose the Al Sultan Signature.';
      if (!NAME_PATTERN.test(t)) return 'Use letters, numbers, spaces and & \' . - only.';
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
          return state.recipient ? '' : 'Choose who this fragrance is for.';
        case 'style':
          if (!state.styles.length) return 'Choose one or two styles.';
          return state.styles.length === DATA.limits.styles ? 'Two styles chosen. Tap one to swap.' : 'You can add one more style.';
        case 'scent':
          if (!state.notes.length) return 'Choose at least one note, up to three.';
          return state.notes.length + ' of ' + DATA.limits.notes + ' notes chosen.';
        case 'intensity':
          return state.intensity ? '' : 'Choose how your fragrance should wear.';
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
        orderingEnabled: DATA.ordering.enabled
      };
    },

    getLineItemProperties: function () {
      var intensity = byId(DATA.intensities, state.intensity);
      var props = {
        'Creation reference': Engine.reference(state),
        'For': (byId(DATA.recipients, state.recipient) || {}).label || '',
        'Style': labelsFor(state.styles, DATA.styles).join(', '),
        'Notes': labelsFor(state.notes, DATA.customerNotes).join(', '),
        'Intensity': intensity ? intensity.label : '',
        'Label': state.personalizationType === 'personalized' ? state.personalizationText.trim() : 'Al Sultan Signature',
        _source_inventory: state.notes
          .map(function (id) {
            return (note(id) || {}).sourceInventoryIds || [];
          })
          .reduce(function (a, b) { return a.concat(b); }, [])
          .join(',')
      };
      return props;
    },

    createPerfume: function () {
      return Promise.resolve({ ok: false, reason: 'preview-mode', properties: OrderHooks.getLineItemProperties() });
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
    bottleSrc: '',
    transitioning: false,
    renderToken: 0,

    init: function (root) {
      this.root = root;
      this.panel = root.querySelector('[data-pb-step-panel]');
      this.stage = root.querySelector('[data-pb-stage]');
      this.continueBtn = root.querySelector('[data-pb-continue]');
      this.backBtn = root.querySelector('[data-pb-back]');
      this.hintEl = root.querySelector('[data-pb-hint]');
      this.bottleSrc = root.getAttribute('data-pb-bottle') || '';
    },

    bottleScene: function (extraClass) {
      return (
        '<div class="pb-scene' + (extraClass ? ' ' + extraClass : '') + '" aria-hidden="true">' +
        '<span class="pb-scene__light pb-scene__light--a"></span>' +
        '<span class="pb-scene__light pb-scene__light--b"></span>' +
        '<span class="pb-scene__floor"></span>' +
        (this.bottleSrc
          ? '<img class="pb-scene__bottle" src="' + escapeHtml(this.bottleSrc) + '" alt="" width="265" height="532" decoding="async">' +
            '<img class="pb-scene__reflection" src="' + escapeHtml(this.bottleSrc) + '" alt="" width="265" height="532" decoding="async">'
          : '') +
        '</div>'
      );
    },

    profileBars: function (p, compact) {
      return (
        '<dl class="pb-profile' + (compact ? ' pb-profile--compact' : '') + '">' +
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

    cardGrid: function (items, selectedIds, name, variant, advice) {
      var gridClass = 'pb-grid';
      if (variant === 'styles') gridClass += ' pb-grid--styles';
      if (variant === 'intensity') gridClass += ' pb-grid--intensity';
      var html = '<div class="' + gridClass + '" role="group" aria-label="' + escapeHtml(name) + '">';
      items.forEach(function (item) {
        var selected = selectedIds.indexOf(item.id) !== -1;
        var suggested = advice && advice.id === item.id;
        var extra = '';
        if (variant === 'styles') extra = ' pb-card--style pb-card--' + item.id;
        if (variant === 'intensity') extra = ' pb-card--intensity pb-card--intensity-' + item.id;
        html +=
          '<button type="button" class="pb-card' + extra + (selected ? ' is-selected' : '') + (suggested ? ' is-suggested' : '') +
          '" data-pb-option="' + escapeHtml(item.id) + '" aria-pressed="' + (selected ? 'true' : 'false') + '">' +
          (variant === 'styles' ? '<span class="pb-card__mark" aria-hidden="true"></span>' : '') +
          (variant === 'intensity' ? '<span class="pb-card__presence" aria-hidden="true"><span></span><span></span><span></span></span>' : '') +
          '<span class="pb-card__label">' + escapeHtml(item.label) + '</span>' +
          (item.detail ? '<span class="pb-card__detail">' + escapeHtml(item.detail) + '</span>' : '') +
          (suggested ? '<span class="pb-card__badge">✦ Suggested for your notes</span>' : '') +
          '<span class="pb-card__check" aria-hidden="true"></span>' +
          '</button>';
      });
      html += '</div>';
      if (advice) html += '<p class="pb-advice"><span aria-hidden="true">✦</span> ' + escapeHtml(advice.text) + '</p>';
      return html;
    },

    noteButton: function (n, scored, atLimit) {
      var selected = state.notes.indexOf(n.id) !== -1;
      var disabled = atLimit && !selected;
      var rec = scored && scored.recommended;
      var reason = rec ? scored.reasons[0].text : '';
      return (
        '<button type="button" class="pb-note' + (selected ? ' is-selected' : '') + (rec ? ' pb-note--recommended' : '') + (disabled ? ' is-disabled' : '') +
        '" data-pb-option="' + escapeHtml(n.id) + '" aria-pressed="' + (selected ? 'true' : 'false') + '"' +
        (disabled ? ' aria-disabled="true"' : '') + '>' +
        '<span class="pb-note__name">' + escapeHtml(n.label) + '</span>' +
        '<span class="pb-note__detail">' + escapeHtml(n.detail) + '</span>' +
        (rec ? '<span class="pb-note__reason"><span aria-hidden="true">✦ </span>' + escapeHtml(reason) + '</span>' : '') +
        (disabled ? '<span class="visually-hidden">. Three notes chosen; remove one to add this.</span>' : '') +
        '</button>'
      );
    },

    noteSection: function () {
      var self = this;
      var atLimit = state.notes.length >= DATA.limits.notes;
      var scores = Engine.scoreAll(state);
      var html = '';

      /* Your blend: chosen notes, always visible at the top */
      var chips = state.notes
        .map(function (id) {
          var n = note(id);
          return (
            '<button type="button" class="pb-creation-chip" data-pb-remove-note="' + escapeHtml(id) + '">' +
            '<span class="pb-creation-chip__tier">' + byId(DATA.tiers, n.tier).short + '</span>' +
            '<span>' + escapeHtml(n.label) + '</span>' +
            '<span class="pb-creation-chip__x" aria-hidden="true">×</span>' +
            '<span class="visually-hidden">, remove</span></button>'
          );
        })
        .join('');
      var pips = '';
      for (var i = 0; i < DATA.limits.notes; i++) pips += '<span class="' + (i < state.notes.length ? 'is-on' : '') + '"></span>';
      html +=
        '<div class="pb-blend" role="region" aria-label="Your blend">' +
        '<div class="pb-blend__head"><span class="pb-blend__label">Your blend</span>' +
        '<span class="pb-blend__count"><span class="pb-blend__pips" aria-hidden="true">' + pips + '</span>' +
        state.notes.length + ' / ' + DATA.limits.notes + '</span></div>' +
        (chips ? '<div class="pb-blend__notes">' + chips + '</div>' : '<p class="pb-blend__empty">Choose up to three notes. Suggestions below follow your style.</p>') +
        '</div>';

      /* Kept from earlier answers (never silently removed) */
      var currentKey = stylesKey(state.styles);
      var kept = state.notes.filter(function (id) {
        var definedNow = state.styles.some(function (sid) {
          return byId(DATA.styles, sid).notes.indexOf(id) !== -1;
        });
        return state.notesPickedUnder[id] && state.notesPickedUnder[id] !== currentKey && !definedNow;
      });
      var notices = kept.length
        ? [labelsFor(kept, DATA.customerNotes).join(' and ') + (kept.length > 1 ? ' were' : ' was') + ' chosen with your earlier style. ' + (kept.length > 1 ? 'They stay' : 'It stays') + ' in your blend; remove only if you wish.']
        : [];
      notices = notices.concat(Engine.hints(state));
      if (notices.length) {
        html += '<ul class="pb-hints">' + notices.map(function (t) { return '<li>' + escapeHtml(t) + '</li>'; }).join('') + '</ul>';
      }

      /* Suggestions with reasons */
      var sugg = Engine.suggestions(state, 4);
      if (sugg.length) {
        html +=
          '<div class="pb-suggest"><h3 class="pb-suggest__title">Suggested for your blend</h3><ul class="pb-suggest__list">' +
          sugg
            .map(function (r) {
              var n = note(r.id);
              return (
                '<li><button type="button" class="pb-suggest__item" data-pb-option="' + escapeHtml(r.id) + '"' + (atLimit ? ' aria-disabled="true"' : '') + '>' +
                '<span class="pb-suggest__name">' + escapeHtml(n.label) + '<span class="pb-suggest__add" aria-hidden="true">+</span></span>' +
                '<span class="pb-suggest__why">' + escapeHtml(r.reasons.slice(0, 2).map(function (x) { return x.text; }).join(' · ')) + '</span>' +
                '</button></li>'
              );
            })
            .join('') +
          '</ul>' +
          (atLimit ? '<p class="pb-suggest__limit">Your blend is full. Remove a note to add a suggestion.</p>' : '') +
          '</div>';
      }

      DATA.tiers.forEach(function (tier) {
        var tierNotes = DATA.customerNotes.filter(function (n) {
          return n.tier === tier.id;
        });
        var rec = tierNotes.filter(function (n) { return scores[n.id] && scores[n.id].recommended; });
        var rest = tierNotes.filter(function (n) { return !(scores[n.id] && scores[n.id].recommended); });
        html +=
          '<div class="pb-notes-block">' +
          '<div class="pb-notes-block__head"><h3 class="pb-notes-block__title" id="pb-tier-' + tier.id + '">' + escapeHtml(tier.title) + '</h3>' +
          '<p class="pb-notes-block__sub">' + escapeHtml(tier.desc) + '</p></div>' +
          '<div class="pb-notes-grid" role="group" aria-labelledby="pb-tier-' + tier.id + '">' +
          rec.concat(rest).map(function (n) { return self.noteButton(n, scores[n.id], atLimit); }).join('') +
          '</div></div>';
      });

      html += '<p class="pb-notes-disclaimer">These choices shape your scent profile. Al Sultan composes the final fragrance.</p>';
      return html;
    },

    personalization: function () {
      var isCustom = state.personalizationType === 'personalized';
      var err = Validation.nameError(state);
      var showErr = isCustom && state.personalizationText.trim() && err;
      return (
        '<div class="pb-personalize pb-personalize--split">' +
        '<div class="pb-personalize__controls">' +
        '<div class="pb-grid pb-grid--two" role="group" aria-label="Presentation">' +
        '<button type="button" class="pb-card' + (!isCustom ? ' is-selected' : '') + '" data-pb-personalize="signature" aria-pressed="' + (!isCustom) + '">' +
        '<span class="pb-card__label">Al Sultan Signature</span><span class="pb-card__detail">Classic Al Sultan presentation.</span><span class="pb-card__check" aria-hidden="true"></span></button>' +
        '<button type="button" class="pb-card' + (isCustom ? ' is-selected' : '') + '" data-pb-personalize="personalized" aria-pressed="' + isCustom + '">' +
        '<span class="pb-card__label">Personalized</span><span class="pb-card__detail">Give your fragrance its own name.</span><span class="pb-card__check" aria-hidden="true"></span></button>' +
        '</div>' +
        (isCustom
          ? '<div class="pb-personalize__field">' +
            '<label class="pb-personalize__label" for="pb-perfume-name">Name your perfume</label>' +
            '<input id="pb-perfume-name" class="pb-personalize__input" type="text" maxlength="' + DATA.limits.nameMax + '" placeholder="MIDNIGHT 01" value="' +
            escapeHtml(state.personalizationText) + '" autocomplete="off" spellcheck="false" aria-describedby="pb-name-help pb-name-error"' +
            (showErr ? ' aria-invalid="true"' : '') + ' data-pb-name-input />' +
            '<p class="pb-personalize__hint" id="pb-name-help"><span data-pb-name-count>' + state.personalizationText.length + '</span> / ' + DATA.limits.nameMax + ' characters</p>' +
            '<p class="pb-personalize__error" id="pb-name-error" data-pb-name-error role="alert">' + (showErr ? escapeHtml(err) : '') + '</p>' +
            '</div>'
          : '<p class="pb-personalize__lead">Your bottle carries the classic Al Sultan signature.</p>') +
        '</div>' +
        '<div class="pb-personalize__stage">' +
        this.bottleScene('pb-scene--hero') +
        this.labelTag() +
        '</div></div>'
      );
    },

    labelTag: function () {
      var isCustom = state.personalizationType === 'personalized';
      var name = isCustom ? state.personalizationText.trim() || 'Your name' : 'Signature';
      return (
        '<div class="pb-tag" aria-hidden="true">' +
        '<span class="pb-tag__brand">AL SULTAN</span>' +
        '<span class="pb-tag__name" data-pb-label-name>' + escapeHtml(name.toUpperCase()) + '</span>' +
        '<span class="pb-tag__sub">Custom Parfum</span>' +
        '<span class="pb-tag__note">Label preview</span>' +
        '</div>'
      );
    },

    review: function () {
      var styleLabels = labelsFor(state.styles, DATA.styles);
      var intensity = byId(DATA.intensities, state.intensity);
      var p = Engine.profile(state);
      var title = state.personalizationType === 'personalized' && state.personalizationText.trim() ? state.personalizationText.trim().toUpperCase() : 'YOUR SIGNATURE';
      var accords = Engine.accords(state);
      var pyramid = DATA.tiers
        .map(function (t) {
          var ids = state.notes.filter(function (id) { return note(id).tier === t.id; });
          return ids.length ? '<li><span>' + t.short + '</span>' + escapeHtml(labelsFor(ids, DATA.customerNotes).join(' · ')) + '</li>' : '';
        })
        .join('');
      function row(label, value, stepId) {
        return (
          '<div><dt>' + label + '</dt><dd>' + value + '</dd>' +
          '<button type="button" class="pb-review__change" data-pb-goto="' + stepId + '">Change<span class="visually-hidden"> ' + label + '</span></button></div>'
        );
      }
      var recipient = byId(DATA.recipients, state.recipient);
      return (
        '<div class="pb-review pb-review--reveal">' +
        '<div class="pb-review__stage">' +
        '<div class="pb-review__visual">' + this.bottleScene('pb-scene--review') + this.labelTag() + '</div>' +
        '<div class="pb-review__card">' +
        '<p class="pb-review__kicker">Your signature is ready</p>' +
        '<h2 class="pb-review__title" tabindex="-1" data-pb-focus>' + escapeHtml(title) + '</h2>' +
        '<p class="pb-review__mood">' + escapeHtml(Engine.character(p)) + (styleLabels.length ? ' · ' + escapeHtml(styleLabels.join(' / ')) : '') + '</p>' +
        '<ul class="pb-review__pyramid" aria-label="Your notes by tier">' + pyramid + '</ul>' +
        (accords.length ? '<ul class="pb-review__accords" aria-label="Why it works">' + accords.map(function (a) { return '<li>' + escapeHtml(a) + '</li>'; }).join('') + '</ul>' : '') +
        '<h3 class="pb-review__subhead">Scent personality</h3>' +
        this.profileBars(p) +
        '<dl class="pb-review__meta">' +
        row('For', escapeHtml(recipient ? recipient.label : '—'), 'you') +
        row('Style', escapeHtml(styleLabels.join(' · ') || '—'), 'style') +
        row('Notes', escapeHtml(labelsFor(state.notes, DATA.customerNotes).join(' · ') || '—'), 'scent') +
        row('Intensity', escapeHtml(intensity ? intensity.label : '—'), 'intensity') +
        row('Presentation', state.personalizationType === 'personalized' ? 'Personalized' : 'Al Sultan Signature', 'personalize') +
        '</dl>' +
        '<p class="pb-review__ref">Creation reference <strong>' + Engine.reference(state) + '</strong></p>' +
        '</div></div>' +
        '<div class="pb-review__actions">' +
        (DATA.ordering.enabled
          ? '<button type="button" class="pb-review__create" data-pb-create>Create My Perfume</button>'
          : '<button type="button" class="pb-review__create" disabled aria-describedby="pb-preview-note">Ordering opens soon</button>') +
        '<button type="button" class="pb-review__edit" data-pb-restart>Start a new creation</button>' +
        '</div>' +
        (DATA.ordering.enabled
          ? ''
          : '<p class="pb-review__note" id="pb-preview-note"><span class="pb-review__badge">Preview</span> This is a preview of your creation. Bottle size, price and delivery are being finalised, so nothing is added to your cart or charged.</p>') +
        '</div>'
      );
    },

    stepCopy: function (stepId) {
      var map = {
        you: { heading: 'Who are we creating for?', support: 'A starting point only. Your fragrance can still go in any direction you choose.' },
        style: { heading: 'How should your fragrance feel?', support: 'Choose one or two moods. The atelier light follows your choice.' },
        scent: { heading: 'Build your scent', support: 'Choose up to three notes. Every suggestion tells you why it fits.' },
        intensity: { heading: 'How should your fragrance wear?', support: '' },
        personalize: { heading: 'Make it yours', support: 'Keep the Al Sultan signature or give your fragrance a name of its own.' },
        perfume: { heading: 'Your signature is ready', support: '' }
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
          body = this.cardGrid(DATA.intensities, state.intensity ? [state.intensity] : [], 'Intensity', 'intensity', Engine.intensityAdvice(state));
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
            '<p class="pb-step__count">Step ' + (state.stepIndex + 1) + ' of ' + DATA.steps.length + '</p>' +
            '<h2 class="pb-step__heading" tabindex="-1" data-pb-focus>' + escapeHtml(copy.heading) + '</h2>' +
            (copy.support ? '<p class="pb-step__support">' + escapeHtml(copy.support) + '</p>' : '') +
            '</header>';

      return (
        '<div class="pb-step__content' + (step.id === 'perfume' ? ' pb-step__content--payoff' : '') + '" data-pb-step-id="' + escapeHtml(step.id) + '">' +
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
          this.panel.querySelector('.pb-notes-grid [data-pb-option="' + focusKey + '"]') ||
          this.panel.querySelector('[data-pb-option="' + focusKey + '"]') ||
          this.panel.querySelector('[data-pb-personalize="' + focusKey + '"]') ||
          this.panel.querySelector('[data-pb-focus]');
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
      var p = Engine.profile(state);
      var mood = Engine.mood(state);
      var step = DATA.steps[state.stepIndex];

      if (mood) {
        root.style.setProperty('--pb-mood-a', mood.a.light);
        root.style.setProperty('--pb-mood-b', mood.b.light);
        root.style.setProperty('--pb-mood-tint', mood.a.tint);
        root.style.setProperty('--pb-mood-ink', mood.a.ink);
        root.setAttribute('data-pb-mood', mood.id);
      } else {
        ['--pb-mood-a', '--pb-mood-b', '--pb-mood-tint', '--pb-mood-ink'].forEach(function (k) {
          root.style.removeProperty(k);
        });
        root.removeAttribute('data-pb-mood');
      }
      var level = state.intensity ? byId(DATA.intensities, state.intensity).level : 0.55;
      root.style.setProperty('--pb-glow', String(0.35 + level * 0.6));
      root.setAttribute('data-pb-step', step ? step.id : '');

      if (!this.stage) return;
      var character = this.stage.querySelector('[data-pb-character]');
      var notesEl = this.stage.querySelector('[data-pb-stage-notes]');
      var profileEl = this.stage.querySelector('[data-pb-profile]');
      var toggle = this.stage.querySelector('[data-pb-profile-toggle]');
      var styleLine = this.stage.querySelector('[data-pb-stage-style]');
      if (character) character.textContent = Engine.character(p) || 'Awaiting your first choice';
      if (styleLine) styleLine.textContent = labelsFor(state.styles, DATA.styles).join(' / ') || (state.recipient ? (byId(DATA.recipients, state.recipient) || {}).label : 'Your creation');
      if (notesEl) {
        notesEl.innerHTML = state.notes
          .map(function (id) {
            var n = note(id);
            return '<li><span>' + byId(DATA.tiers, n.tier).short + '</span>' + escapeHtml(n.label) + '</li>';
          })
          .join('');
        notesEl.hidden = !state.notes.length;
      }
      if (profileEl) {
        if (!profileEl.querySelector('.pb-profile')) {
          profileEl.innerHTML = this.profileBars(null, true) + '<p class="pb-stage__basis" data-pb-basis></p>';
        }
        var fills = profileEl.querySelectorAll('.pb-profile__fill');
        var nums = profileEl.querySelectorAll('.pb-profile__num');
        DATA.personality.forEach(function (d, i) {
          var v = p ? p[d.key] : 0;
          fills[i].style.setProperty('--pb-v', v + '%');
          nums[i].innerHTML = v + '<span class="visually-hidden"> out of 100</span>';
        });
        profileEl.querySelector('[data-pb-basis]').textContent = !p
          ? 'Your scent personality appears as you choose.'
          : p.basis === 'notes'
            ? 'Calculated from your notes and style.'
            : 'Based on your style. Notes refine it.';
      }
      if (toggle) {
        toggle.hidden = !p;
        toggle.setAttribute('aria-expanded', state.profileOpen ? 'true' : 'false');
        this.stage.classList.toggle('is-profile-open', !!state.profileOpen);
      }
      this.stage.classList.toggle('has-profile', !!p);
    },

    updateChrome: function () {
      var step = DATA.steps[state.stepIndex];
      if (!step) return;
      var idx = state.stepIndex;
      var total = DATA.steps.length;
      var pct = total <= 1 ? 100 : (idx / (total - 1)) * 100;
      var pathFill = this.root.querySelector('[data-pb-path-fill]');
      var pathEnergy = this.root.querySelector('[data-pb-path-energy]');
      if (pathFill) pathFill.style.width = pct + '%';
      if (pathEnergy) pathEnergy.style.left = pct + '%';

      var reachable = Navigation.maxReachable(state);
      this.root.querySelectorAll('[data-journey]').forEach(function (el) {
        var i = DATA.steps.map(function (s) { return s.id; }).indexOf(el.getAttribute('data-journey'));
        el.classList.toggle('is-active', i === idx);
        el.classList.toggle('is-complete', i < idx);
        el.classList.toggle('is-payoff', step.id === 'perfume' && i === idx);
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
      if (countEl) countEl.textContent = pad2(idx + 1) + ' / ' + pad2(total);
      if (labelEl) labelEl.textContent = step.label;
      if (fillEl) fillEl.style.width = ((idx + 1) / total) * 100 + '%';

      var actions = this.root.querySelector('[data-pb-actions]');
      if (actions) actions.hidden = step.id === 'perfume';
      if (this.backBtn) this.backBtn.disabled = idx === 0 || this.transitioning;
      if (this.continueBtn) {
        this.continueBtn.disabled = !Validation.canContinue() || this.transitioning;
        var label = this.continueBtn.querySelector('[data-pb-continue-label]');
        if (label) label.textContent = step.id === 'personalize' ? 'Reveal my perfume' : 'Continue';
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
        if (t.hasAttribute('data-pb-option')) {
          if (t.getAttribute('aria-disabled') === 'true') {
            self.announce('Your blend already has three notes. Remove one to add another.');
            return;
          }
          self.toggleSelection(DATA.steps[state.stepIndex].id, t.getAttribute('data-pb-option'));
        } else if (t.hasAttribute('data-pb-remove-note')) {
          var id = t.getAttribute('data-pb-remove-note');
          self.toggleMulti('notes', id, DATA.limits.notes);
          self.announce((note(id) || {}).label + ' removed from your blend.');
          self.renderStep(null, state.notes[0] || id);
        } else if (t.hasAttribute('data-pb-personalize')) {
          state.personalizationType = t.getAttribute('data-pb-personalize');
          self.renderStep(null, state.personalizationType);
        } else if (t.hasAttribute('data-pb-goto')) {
          Navigation.goTo(DATA.steps.map(function (s) { return s.id; }).indexOf(t.getAttribute('data-pb-goto')), true);
        } else if (t.hasAttribute('data-pb-restart')) {
          Navigation.restart();
        }
      });

      this.panel.addEventListener('input', function (evt) {
        var input = evt.target.closest('[data-pb-name-input]');
        if (!input) return;
        state.personalizationText = input.value.slice(0, DATA.limits.nameMax);
        var err = state.personalizationText.trim() ? Validation.nameError(state) : '';
        input.setAttribute('aria-invalid', err ? 'true' : 'false');
        var errEl = self.panel.querySelector('[data-pb-name-error]');
        if (errEl) errEl.textContent = err;
        var count = self.panel.querySelector('[data-pb-name-count]');
        if (count) count.textContent = state.personalizationText.length;
        var label = self.panel.querySelector('[data-pb-label-name]');
        if (label) label.textContent = (state.personalizationText.trim() || 'Your name').toUpperCase();
        Storage.save();
        self.updateChrome();
      });

      this.panel.addEventListener('keydown', function (evt) {
        if (evt.key === 'Enter' && evt.target.closest('[data-pb-name-input]')) {
          evt.preventDefault();
          Navigation.next();
        }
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

    announce: function (msg) {
      var live = this.root.querySelector('[data-pb-announce]');
      if (!live) return;
      live.textContent = '';
      window.setTimeout(function () {
        live.textContent = msg;
      }, 30);
    },

    toggleSelection: function (stepId, id) {
      switch (stepId) {
        case 'you':
          state.recipient = id;
          break;
        case 'style':
          this.toggleMulti('styles', id, DATA.limits.styles);
          break;
        case 'scent':
          var had = state.notes.indexOf(id) !== -1;
          this.toggleMulti('notes', id, DATA.limits.notes);
          if (!had && state.notes.indexOf(id) !== -1) {
            state.notesPickedUnder[id] = stylesKey(state.styles);
            this.announce((note(id) || {}).label + ' added. ' + state.notes.length + ' of 3 notes.');
          } else if (had) {
            this.announce((note(id) || {}).label + ' removed. ' + state.notes.length + ' of 3 notes.');
          }
          break;
        case 'intensity':
          state.intensity = id;
          break;
      }
      this.renderStep(null, id);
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

    showIntro: function () {
      var intro = this.root.querySelector('[data-pb-intro]');
      var shell = this.root.querySelector('[data-pb-shell]');
      if (shell) shell.hidden = true;
      if (intro) intro.hidden = false;
      this.root.classList.remove('is-building');
      Intro.refresh(this.root);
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

    start: function (resume) {
      if (!resume) {
        state = createInitialState();
        Storage.clear();
      }
      this.showShell();
      this.pushHistory(false);
      UI.renderStep('forward');
    },

    restart: function () {
      state = createInitialState();
      this.pushHistory(false);
      UI.renderStep('back');
    },

    goTo: function (index, push) {
      if (index < 0 || UI.transitioning) return;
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
      if (s && typeof s.pbStep === 'number') {
        this.showShell();
        UI.transitioning = false;
        var target = Math.min(s.pbStep, this.maxReachable(state));
        var dir = target < state.stepIndex ? 'back' : 'forward';
        state.stepIndex = target;
        UI.renderStep(dir);
      } else if (!this.root.querySelector('[data-pb-shell]').hidden) {
        Storage.save();
        this.showIntro();
      }
    }
  };

  /* ============================================================
     INTRO — resume an unfinished creation after refresh
     ============================================================ */
  var Intro = {
    refresh: function (root) {
      var resume = root.querySelector('[data-pb-resume]');
      if (resume) resume.hidden = !Storage.hasProgress(state);
    }
  };

  /* ============================================================
     BOOT
     ============================================================ */
  function boot(root) {
    if (!root || root.dataset.pbReady) return;
    root.dataset.pbReady = 'true';
    UI.init(root);
    Navigation.root = root;
    UI.bindEvents();

    var saved = Storage.load();
    if (saved) state = saved;

    var startBtn = root.querySelector('[data-pb-start]');
    if (startBtn) {
      startBtn.addEventListener('click', function () {
        Navigation.start(false);
      });
    }
    var resumeBtn = root.querySelector('[data-pb-resume-btn]');
    if (resumeBtn) {
      resumeBtn.addEventListener('click', function () {
        Navigation.start(true);
      });
    }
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

    /* Refresh while building: the history entry still carries pbStep, so reopen that step. */
    var hs = window.history.state;
    if (saved && hs && typeof hs.pbStep === 'number') {
      state.stepIndex = Math.min(hs.pbStep, Navigation.maxReachable(state));
      Navigation.showShell();
      UI.renderStep(null);
    } else {
      Intro.refresh(root);
      UI.updateStage();
    }

    root._perfumeBuilder = {
      getState: function () { return OrderHooks.getSnapshot(); },
      getData: function () { return DATA; },
      engine: Engine,
      hooks: OrderHooks
    };
  }

  var popstateBound = false;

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
