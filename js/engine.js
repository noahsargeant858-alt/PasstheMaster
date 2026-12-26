/*
 * PassTheMaster — game engine (pure logic, no DOM).
 * Works in the browser (window.PTMEngine) and in Node (module.exports) for tests.
 */
(function (root) {
  "use strict";

  // Survival: rounds never end. Each round a bigger share of the category's
  // answers are ZAP answers (the Master's hand), capped so a round is always winnable.
  var ZAP_START = 0.05, ZAP_STEP = 0.035, ZAP_MAX = 0.85;
  function zapFraction(round) {
    return Math.min(ZAP_MAX, ZAP_START + ZAP_STEP * (round - 1)); // r1 5%, r10 37%, r20 72%, r24+ 85%
  }
  // Small categories only show up early, while the zap share is low.
  function minPool(round) { return Math.min(20, 3 + round); }

  // ---------- seeded randomness ----------
  function hashString(str) {
    var h = 1779033703 ^ str.length;
    for (var i = 0; i < str.length; i++) {
      h = Math.imul(h ^ str.charCodeAt(i), 3432918353);
      h = (h << 13) | (h >>> 19);
    }
    h = Math.imul(h ^ (h >>> 16), 2246822507);
    h = Math.imul(h ^ (h >>> 13), 3266489909);
    return (h ^= h >>> 16) >>> 0;
  }

  function mulberry32(seed) {
    var a = seed >>> 0;
    return function () {
      a = (a + 0x6d2b79f5) >>> 0;
      var t = a;
      t = Math.imul(t ^ (t >>> 15), t | 1);
      t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
      return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
    };
  }

  // ---------- text matching ----------
  function norm(s) {
    return String(s)
      .toLowerCase()
      .normalize("NFD")
      .replace(/[\u0300-\u036f]/g, "")
      .replace(/&/g, " and ")
      .replace(/['’‘`.]/g, "")
      .replace(/[^a-z0-9]+/g, " ")
      .trim()
      .replace(/^(the|a|an) (?=\S)/, "")
      .replace(/ /g, "");
  }

  function levenshtein(a, b) {
    if (a === b) return 0;
    var m = a.length, n = b.length;
    if (!m) return n;
    if (!n) return m;
    var prev = new Array(n + 1), cur = new Array(n + 1);
    for (var j = 0; j <= n; j++) prev[j] = j;
    for (var i = 1; i <= m; i++) {
      cur[0] = i;
      for (j = 1; j <= n; j++) {
        var cost = a.charCodeAt(i - 1) === b.charCodeAt(j - 1) ? 0 : 1;
        cur[j] = Math.min(prev[j] + 1, cur[j - 1] + 1, prev[j - 1] + cost);
      }
      var tmp = prev; prev = cur; cur = tmp;
    }
    return prev[n];
  }

  // Turns the raw category data into something quick to match against.
  function prepareCategory(raw) {
    var answers = raw.answers.map(function (entry, idx) {
      var parts = entry.split("|").map(function (p) { return p.trim(); });
      var keys = [];
      parts.forEach(function (p) {
        var k = norm(p);
        if (k && keys.indexOf(k) === -1) keys.push(k);
      });
      return { idx: idx, name: parts[0], keys: keys };
    });
    var lookup = {};
    answers.forEach(function (a) {
      a.keys.forEach(function (k) { lookup[k] = a; });
    });
    var traps = {};
    Object.keys(raw.traps || {}).forEach(function (k) {
      k.split("|").forEach(function (alias) { traps[norm(alias)] = raw.traps[k]; });
    });
    return {
      id: raw.id,
      prompt: raw.prompt,
      emoji: raw.emoji || "❓",
      exact: !!raw.exact,
      answers: answers,
      lookup: lookup,
      traps: traps,
      size: answers.length
    };
  }

  // Returns {type:"answer", answer} | {type:"trap", message} | {type:"invalid"}
  function matchAnswer(cat, input) {
    var k = norm(input);
    if (!k) return { type: "invalid" };
    if (cat.traps[k]) return { type: "trap", message: cat.traps[k] };
    if (cat.lookup[k]) return { type: "answer", answer: cat.lookup[k] };
    if (!cat.exact) {
      // plurals: "lungs" -> "lung", "tomatoes" -> "tomato", "olive" -> "olives"
      var variants = [];
      if (k.length > 3 && /s$/.test(k)) variants.push(k.slice(0, -1));
      if (k.length > 4 && /es$/.test(k)) variants.push(k.slice(0, -2));
      if (k.length > 4 && /ies$/.test(k)) variants.push(k.slice(0, -3) + "y");
      variants.push(k + "s");
      for (var v = 0; v < variants.length; v++) {
        if (cat.traps[variants[v]]) return { type: "trap", message: cat.traps[variants[v]] };
        if (cat.lookup[variants[v]]) return { type: "answer", answer: cat.lookup[variants[v]] };
      }
      // typo tolerance — strict, so "Australia" never sneaks in as "Austria"
      var maxDist = k.length >= 10 ? 2 : k.length >= 5 ? 1 : 0;
      if (maxDist > 0) {
        var best = null, bestD = Infinity, tie = false;
        Object.keys(cat.lookup).forEach(function (key) {
          if (Math.abs(key.length - k.length) > maxDist) return;
          var d = levenshtein(k, key);
          if (d < bestD) { bestD = d; best = cat.lookup[key]; tie = false; }
          else if (d === bestD && cat.lookup[key] !== best) tie = true;
        });
        if (best && bestD <= maxDist && !tie) return { type: "answer", answer: best, fuzzy: true };
      }
    }
    return { type: "invalid" };
  }

  // ---------- the Master ----------
  function masterCount(round, size) {
    var c = Math.round(size * zapFraction(round));
    return Math.max(1, Math.min(c, size - 2));
  }

  // Weighted pick without replacement: popular (early-listed) answers are ~4x
  // more likely to be in the Master's hand than the obscure ones.
  function masterPick(cat, count, rng) {
    var n = cat.size;
    var keyed = cat.answers.map(function (a, i) {
      var w = 1 + 3 * (n > 1 ? 1 - i / (n - 1) : 1);
      return { a: a, key: Math.pow(rng(), 1 / w) };
    });
    keyed.sort(function (x, y) { return y.key - x.key; });
    return keyed.slice(0, count).map(function (x) { return x.a.idx; }).sort(function (x, y) { return x - y; });
  }

  // An endless, deterministic run: the same seed always gives the same rounds.
  function createRun(categories, seedStr) {
    var rng = mulberry32(hashString("passthemaster:" + seedStr));
    var deck = [], rounds = [], lastId = null;
    function refill() {
      deck = categories.slice();
      for (var i = deck.length - 1; i > 0; i--) {
        var j = Math.floor(rng() * (i + 1));
        var t = deck[i]; deck[i] = deck[j]; deck[j] = t;
      }
    }
    function next() {
      var round = rounds.length + 1, need = minPool(round), pos = -1;
      for (var attempt = 0; attempt < 2 && pos === -1; attempt++) {
        if (attempt === 1 || !deck.length) refill();
        for (var c = 0; c < deck.length; c++) {
          if (deck[c].size >= need && deck[c].id !== lastId) { pos = c; break; }
        }
      }
      if (pos === -1) throw new Error("No category big enough for round " + round);
      var cat = deck.splice(pos, 1)[0];
      lastId = cat.id;
      var count = masterCount(round, cat.size);
      var r = { round: round, category: cat, masterCount: count, master: masterPick(cat, count, rng) };
      rounds.push(r);
      return r;
    }
    return {
      rounds: rounds,
      get: function (round) { while (rounds.length < round) next(); return rounds[round - 1]; }
    };
  }

  // ---------- dates ----------
  var EPOCH = "2026-12-26"; // puzzle #1

  function localDateKey(d) {
    d = d || new Date();
    var m = d.getMonth() + 1, day = d.getDate();
    return d.getFullYear() + "-" + (m < 10 ? "0" : "") + m + "-" + (day < 10 ? "0" : "") + day;
  }

  function puzzleNumber(dateKey) {
    var a = Date.UTC.apply(null, EPOCH.split("-").map(Number).map(function (v, i) { return i === 1 ? v - 1 : v; }));
    var p = dateKey.split("-").map(Number);
    var b = Date.UTC(p[0], p[1] - 1, p[2]);
    return Math.round((b - a) / 86400000) + 1;
  }

  var api = {
    zapFraction: zapFraction,
    minPool: minPool,
    norm: norm,
    levenshtein: levenshtein,
    prepareCategory: prepareCategory,
    matchAnswer: matchAnswer,
    masterCount: masterCount,
    masterPick: masterPick,
    createRun: createRun,
    hashString: hashString,
    mulberry32: mulberry32,
    localDateKey: localDateKey,
    puzzleNumber: puzzleNumber
  };

  if (typeof module !== "undefined" && module.exports) module.exports = api;
  else root.PTMEngine = api;
})(typeof window !== "undefined" ? window : this);
