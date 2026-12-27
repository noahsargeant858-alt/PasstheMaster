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

  // The rules a run is played under. A day's run must never change once people have played it, so
  // new rules only start at a midnight: daily runs before RULES_V2 keep the original rules (v1).
  // v2: the wizard only ever holds the top two-thirds of his list (he holds the OBVIOUS answers),
  // and each round's hand has its own random stream, so editing one prompt can't change other rounds.
  var RULES_V2 = "2026-12-27", ZAP_TOP = 2 / 3;
  function rulesFor(dateKey) { return !dateKey || dateKey >= RULES_V2 ? 2 : 1; }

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
  // raw.rule: {re, text}, a pattern every answer must match (ends with A, rhymes with CAT...).
  // raw.fit: words a real answer's encyclopedia entry should mention ("dinosaur", "theropod"...).
  function prepareCategory(raw) {
    var answers = raw.answers.map(function (entry, idx) {
      var parts = entry.split("|").map(function (p) { return p.trim(); });
      var keys = [];
      parts.forEach(function (p) {
        var k = norm(p);
        if (k && keys.indexOf(k) === -1) keys.push(k);
      });
      return { idx: idx, name: parts[0], names: parts, keys: keys };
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
      rule: raw.rule ? { re: new RegExp(raw.rule.re), text: raw.rule.text } : null,
      fit: raw.fit && raw.fit.length ? new RegExp("\\b(" + raw.fit.join("|") + ")(s|es)?\\b", "i") : null,
      answers: answers,
      lookup: lookup,
      traps: traps,
      size: answers.length
    };
  }

  // Returns {type:"answer", answer} | {type:"suggest", answer, answers} | {type:"trap", message} | {type:"invalid"}.
  // Exact names, aliases and plurals count straight away. Anything merely CLOSE to a listed answer
  // comes back as a suggestion ("Did you mean...?", or "Which one?" when it could be several)
  // for the player to confirm, never a silent fix.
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
    return s.length ? { type: "suggest", answer: s[0], answers: s } : { type: "invalid" };
  }

  // The listed answers a normalised input is probably reaching for (at most three, best first).
  // Catches typos ("jupitor"), and half-names ("lennon" -> John Lennon, "kanagawa" -> The Great Wave
  // off Kanagawa). "congo" or "dominican" could be either of two, so they get both. Never across
  // different numbers: Toy Story 3 is not a typo of Toy Story 2.
  function digitsOf(s) { return (s.match(/[0-9]+/g) || []).join(","); }
  function suggest(cat, k) {
    var maxDist = k.length >= 12 ? 3 : k.length >= 7 ? 2 : k.length >= 4 ? 1 : 0, dk = digitsOf(k);
    var found = [], near = [], bestD = Infinity, hits = [];
    var add = function (list, a) { if (list.indexOf(a) === -1) list.push(a); };
    Object.keys(cat.lookup).forEach(function (key) {
      if (digitsOf(key) !== dk) return;
      var a = cat.lookup[key];
      if (Math.abs(key.length - k.length) <= maxDist) {
        var d = levenshtein(k, key);
        if (d < bestD) { bestD = d; near = [a]; } else if (d === bestD) add(near, a);
      }
      if (k.length >= 4 && key.length > k.length && (key.indexOf(k) === 0 || key.slice(-k.length) === k)) add(hits, a);
    });
    if (bestD <= maxDist) near.forEach(function (a) { add(found, a); });
    if (hits.length <= 3) hits.forEach(function (a) { add(found, a); });
    return found.length <= 3 ? found : []; // more than three is too vague to ask about
  }

  // A prompt's hard rule (ends with A, has a double O...): null if the answer passes, else the reason.
  function checkRule(cat, input) {
    if (!cat.rule) return null;
    // the raw text too, so accents count: "café" rhymes with DAY even though it matches as "cafe"
    return cat.rule.re.test(norm(input)) || cat.rule.re.test(String(input).toLowerCase().trim()) ? null : cat.rule.text;
  }
  // Does an encyclopedia description of the answer sound like the right kind of thing? (No fit list: anything goes.)
  function fits(cat, text) { return !cat.fit || cat.fit.test(String(text || "")); }

  // ---------- the Master ----------
  function masterCount(round, size, rules) {
    var c = Math.max(1, Math.min(Math.round(size * zapFraction(round)), size - 2));
    return rules === 1 ? c : Math.min(c, Math.ceil(size * ZAP_TOP));
  }

  // Weighted pick without replacement, favouring the top of the list: the wizard holds the OBVIOUS
  // answers. v2: only the top two-thirds can ever be in his hand, weighted by the cube of the rank,
  // so the #1 answer is ~25x likelier than one halfway down. v1: the whole list, top ~4x likelier.
  function masterPick(cat, count, rng, rules) {
    var n = cat.size, top = rules === 1 ? n : Math.ceil(n * ZAP_TOP);
    var keyed = cat.answers.slice(0, top).map(function (a, i) {
      var w = rules === 1 ? 1 + 3 * (n > 1 ? 1 - i / (n - 1) : 1) : Math.pow((n - i) / n, 3);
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
    var rules = opts.rules || 2;
    var rng = mulberry32(hashString("passthemaster:" + seedStr));
    var byId = {};
    (opts.all || categories).forEach(function (c) { byId[c.id] = c; });
    var seq = opts.sequence || null, seqPos = opts.start || 0, pending = [];
    var deck = [], rounds = [], recent = [], taken = {};
    var recentMax = Math.max(1, Math.min(20, Math.floor(categories.length / 2)));

    function ok(c, need, strict) { return c.size >= need && !taken[c.id] && (!strict || recent.indexOf(c.id) === -1); }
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
      // Always pick, even when restoring, so the random stream (and every later round and hand)
      // is exactly what the original run saw. The saved id only wins if the prompt list changed since.
      var cat = pick(minPool(round));
      if (forced && byId[forced] && forced !== cat.id) {
        // the list changed under a saved run: keep the saved prompt, put the pick back, and never repeat the saved one
        if (seq) pending.unshift(cat); else deck.unshift(cat);
        cat = byId[forced]; taken[cat.id] = true;
      }
      recent.push(cat.id); if (recent.length > recentMax) recent.shift();
      var count = masterCount(round, cat.size, rules);
      var handRng = rules === 1 ? rng : mulberry32(hashString("passthemaster:hand:" + seedStr + ":" + round));
      var r = { round: round, category: cat, masterCount: count, master: masterPick(cat, count, handRng, rules), seconds: timeLimit(round) };
      rounds.push(r);
      return r;
    }
    return {
      rounds: rounds,
      get: function (round) { while (rounds.length < round) next(); return rounds[round - 1]; }
    };
  }

  // A rough style tag, so a day's fresh prompts don't come in clumps of the same kind.
  function styleOf(c) {
    if (/letter|word|rhymes|-ology|double o/i.test(c.prompt)) return "word";
    if (c.closed) return "closed";
    if (/^name something/i.test(c.prompt)) return "thing";
    return "category";
  }
  // The day's fresh prompts in a seeded shuffle: open with a crowd-pleaser (an open, non-word prompt),
  // and never the same style twice in a row when it can be helped.
  function orderFresh(fresh, dateKey) {
    var pool = shuffled(fresh, mulberry32(hashString("passthemaster:fresh:" + dateKey))), out = [];
    while (pool.length) {
      var prev = out.length ? styleOf(out[out.length - 1]) : null, k = -1;
      for (var i = 0; i < pool.length && k < 0; i++) {
        var st = styleOf(pool[i]);
        if (out.length === 0 ? st === "category" || st === "thing" : st !== prev) k = i;
      }
      out.push(pool.splice(k < 0 ? 0 : k, 1)[0]);
    }
    return out;
  }

  // The wizard's prediction: the round where someone who always says the MOST obvious answer gets zapped.
  function prediction(run, maxRound) {
    for (var r = 1; r <= (maxRound || 60); r++) if (run.get(r).master.indexOf(0) !== -1) return r;
    return null;
  }

  // Prompts released by a date: evergreen ones plus any whose day has come.
  function released(categories, dateKey) {
    return categories.filter(function (c) { return !c.day || c.day <= dateKey; });
  }

  // Daily Run: that day's fresh prompts open the run, then the evergreen sequence.
  // Fresh prompts from earlier days live on in Survival, so daily runs keep a stable evergreen backbone.
  function createDailyRun(categories, dateKey, opts) {
    opts = opts || {};
    opts.rules = rulesFor(dateKey);
    var evergreen = categories.filter(function (c) { return !c.day; });
    var fresh = categories.filter(function (c) { return c.day === dateKey; });
    if (opts.rules === 2) fresh = orderFresh(fresh, dateKey); // v1 played them in list order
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
    orderFresh: orderFresh,
    rulesFor: rulesFor,
    checkRule: checkRule,
    fits: fits,
    styleOf: styleOf,
    prediction: prediction,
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
