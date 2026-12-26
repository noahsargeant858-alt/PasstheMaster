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
  // Seconds you get to answer: 30s in round 1, one second less each round, never under 10s.
  function timeLimit(round) { return Math.max(10, 31 - round); }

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
      closed: !!raw.closed,
      day: raw.day || null,
      answers: answers,
      lookup: lookup,
      traps: traps,
      size: answers.length
    };
  }

  // Returns {type:"answer", answer} | {type:"suggest", answer} | {type:"trap", message} | {type:"invalid"}.
  // Exact names, aliases and plurals count straight away. Anything merely CLOSE to a listed answer
  // comes back as a suggestion ("Did you mean...?") for the player to confirm, never a silent fix.
  function matchAnswer(cat, input) {
    var k = norm(input);
    if (!k) return { type: "invalid" };
    if (cat.traps[k]) return { type: "trap", message: cat.traps[k] };
    if (cat.lookup[k]) return { type: "answer", answer: cat.lookup[k] };
    if (cat.exact) return { type: "invalid" };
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
    var s = suggest(cat, k);
    return s ? { type: "suggest", answer: s } : { type: "invalid" };
  }

  // The closest listed answer to a normalised input, or null. Catches typos ("jupitor"),
  // and half-names ("lennon" -> John Lennon, "kanagawa" -> The Great Wave off Kanagawa).
  function suggest(cat, k) {
    var maxDist = k.length >= 12 ? 3 : k.length >= 7 ? 2 : k.length >= 4 ? 1 : 0;
    var best = null, bestD = Infinity;
    Object.keys(cat.lookup).forEach(function (key) {
      if (Math.abs(key.length - k.length) > maxDist) return;
      var d = levenshtein(k, key);
      if (d < bestD) { bestD = d; best = cat.lookup[key]; }
    });
    if (best && bestD <= maxDist) return best;
    if (k.length >= 4) {
      var hits = [];
      Object.keys(cat.lookup).forEach(function (key) {
        if (key.length > k.length && (key.indexOf(k) === 0 || key.slice(-k.length) === k) && hits.indexOf(cat.lookup[key]) === -1) hits.push(cat.lookup[key]);
      });
      if (hits.length === 1) return hits[0];
    }
    return null;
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

  function shuffled(list, rng) {
    var out = list.slice();
    for (var i = out.length - 1; i > 0; i--) {
      var j = Math.floor(rng() * (i + 1));
      var t = out[i]; out[i] = out[j]; out[j] = t;
    }
    return out;
  }

  // One long shared sequence of categories for the Daily Run: day N starts DAILY_STRIDE
  // places after day N-1, so the early rounds (the ones everyone plays) stay fresh day to day.
  var DAILY_STRIDE = 10;
  function dailySequence(categories) {
    var sorted = categories.slice().sort(function (a, b) { return a.id < b.id ? -1 : 1; });
    var cycles = {};
    return function (pos) {
      var n = sorted.length, c = Math.floor(pos / n);
      if (!cycles[c]) cycles[c] = shuffled(sorted, mulberry32(hashString("passthemaster:daily-cycle:" + c)));
      return cycles[c][pos % n];
    };
  }

  // An endless, deterministic run: the same seed always gives the same rounds.
  // opts.sequence/opts.start: draw categories from a shared sequence (Daily Run).
  // opts.prefix: category ids the first rounds must use (to restore a saved run
  // even if the category list changed since).
  function createRun(categories, seedStr, opts) {
    opts = opts || {};
    var rng = mulberry32(hashString("passthemaster:" + seedStr));
    var byId = {};
    (opts.all || categories).forEach(function (c) { byId[c.id] = c; });
    var seq = opts.sequence || null, seqPos = opts.start || 0, pending = [];
    var deck = [], rounds = [], recent = [];
    var recentMax = Math.max(1, Math.min(20, Math.floor(categories.length / 2)));

    function ok(c, need, strict) { return c.size >= need && (!strict || recent.indexOf(c.id) === -1); }
    function pick(need) {
      for (var strict = 1; strict >= 0; strict--) {
        if (seq) {
          for (var i = 0; i < pending.length; i++) if (ok(pending[i], need, strict)) return pending.splice(i, 1)[0];
          for (var g = 0; g < categories.length * 2; g++) {
            var c = seq(seqPos++);
            if (ok(c, need, strict)) return c;
            pending.push(c);
          }
        } else {
          for (var attempt = 0; attempt < 2; attempt++) {
            if (attempt === 1 || !deck.length) deck = shuffled(categories, rng);
            for (var k = 0; k < deck.length; k++) if (ok(deck[k], need, strict)) return deck.splice(k, 1)[0];
          }
        }
      }
      throw new Error("No category big enough for round " + (rounds.length + 1));
    }
    function next() {
      var round = rounds.length + 1, forced = opts.prefix && opts.prefix[round - 1];
      var cat = forced && byId[forced] ? byId[forced] : pick(minPool(round));
      recent.push(cat.id); if (recent.length > recentMax) recent.shift();
      var count = masterCount(round, cat.size);
      var r = { round: round, category: cat, masterCount: count, master: masterPick(cat, count, rng), seconds: timeLimit(round) };
      rounds.push(r);
      return r;
    }
    return {
      rounds: rounds,
      get: function (round) { while (rounds.length < round) next(); return rounds[round - 1]; }
    };
  }

  // Prompts released by a date: evergreen ones plus any whose day has come.
  function released(categories, dateKey) {
    return categories.filter(function (c) { return !c.day || c.day <= dateKey; });
  }

  // Daily Run: that day's fresh prompts open the run (in list order), then the evergreen sequence.
  // Fresh prompts from earlier days live on in Survival, so daily runs keep a stable evergreen backbone.
  function createDailyRun(categories, dateKey, opts) {
    opts = opts || {};
    var evergreen = categories.filter(function (c) { return !c.day; });
    var fresh = categories.filter(function (c) { return c.day === dateKey; });
    var base = dailySequence(evergreen), start = (puzzleNumber(dateKey) - 1) * DAILY_STRIDE;
    opts.sequence = function (pos) { return pos - start < fresh.length ? fresh[pos - start] : base(pos - fresh.length); };
    opts.start = start;
    opts.all = categories;
    return createRun(evergreen.concat(fresh), dateKey, opts);
  }

  function createSurvivalRun(categories, seedStr, dateKey, opts) {
    opts = opts || {};
    opts.all = categories;
    return createRun(released(categories, dateKey), seedStr, opts);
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
    createDailyRun: createDailyRun,
    createSurvivalRun: createSurvivalRun,
    released: released,
    suggest: suggest,
    timeLimit: timeLimit,
    hashString: hashString,
    mulberry32: mulberry32,
    localDateKey: localDateKey,
    puzzleNumber: puzzleNumber
  };

  if (typeof module !== "undefined" && module.exports) module.exports = api;
  else root.PTMEngine = api;
})(typeof window !== "undefined" ? window : this);
