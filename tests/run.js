/* Run with: node tests/run.js */
"use strict";
var E = require("../js/engine.js");
var RAW = require("../js/categories.js");

var failures = 0;
function check(cond, msg) {
  if (!cond) { failures++; console.error("FAIL:", msg); }
}

// --- data integrity ---
var ids = {};
RAW.forEach(function (raw) {
  check(!ids[raw.id], "duplicate category id " + raw.id);
  ids[raw.id] = true;
  var seen = {};
  raw.answers.forEach(function (entry) {
    entry.split("|").forEach(function (alias) {
      var k = E.norm(alias);
      check(k.length > 0, raw.id + ": empty alias in '" + entry + "'");
      if (seen[k] && seen[k] !== entry) check(false, raw.id + ": alias '" + alias + "' in both '" + seen[k] + "' and '" + entry + "'");
      else if (seen[k] === entry && entry.split("|").filter(function (a) { return E.norm(a) === k; }).length < 2) check(false, raw.id + ": duplicate entry '" + entry + "'");
      seen[k] = entry;
    });
  });
  Object.keys(raw.traps || {}).forEach(function (t) {
    t.split("|").forEach(function (alias) {
      check(!seen[E.norm(alias)], raw.id + ": trap '" + alias + "' is also a valid answer");
    });
  });
});

var CATS = RAW.map(E.prepareCategory);
var byId = {};
CATS.forEach(function (c) { byId[c.id] = c; });

// --- prompt rules ---
RAW.forEach(function (raw) {
  check(raw.closed || raw.answers.length >= 20, raw.id + ": open prompts need at least 20 wizard answers");
  check(raw.closed || raw.answers.length <= 40, raw.id + ": open prompts list only the wizard's obvious answers (max 40)");
  check(!raw.day || /^\d{4}-\d{2}-\d{2}$/.test(raw.day), raw.id + ": bad day");
});
// a prompt pinned to a day opens that day's Daily Run, and isn't in Survival before then
var pinned = RAW.filter(function (c) { return c.day; });
pinned.forEach(function (raw) {
  var dr = E.createDailyRun(CATS, raw.day), found = false;
  for (var i = 1; i <= 12; i++) if (dr.get(i).category.id === raw.id) found = true;
  check(found, raw.id + ": should open the Daily Run on " + raw.day);
  check(E.released(CATS, "2026-01-01").every(function (c) { return c.id !== raw.id; }), raw.id + ": released too early");
});

// --- matching ---
function m(id, input) { return E.matchAnswer(byId[id], input); }
function expectAnswer(id, input, name) {
  var r = m(id, input);
  check(r.type === "answer" && r.answer.name === name, id + ": '" + input + "' should match '" + name + "', got " + JSON.stringify(r.type === "answer" ? r.answer.name : r));
}
function expectType(id, input, type) {
  var r = m(id, input);
  check(r.type === type, id + ": '" + input + "' should be " + type + ", got " + r.type);
}
expectAnswer("planets", "  MARS ", "Mars");
// close-but-not-quite comes back as a suggestion, never a silent fix
function expectSuggest(id, input, name) {
  var r = m(id, input);
  check(r.type === "suggest" && r.answer.name === name, id + ": '" + input + "' should suggest '" + name + "', got " + JSON.stringify(r.type === "suggest" || r.type === "answer" ? r.type + ":" + r.answer.name : r.type));
}
expectSuggest("planets", "jupitor", "Jupiter");
expectSuggest("scousers", "lennon", "John Lennon");
expectSuggest("famous-paintings", "mona lsia", "Mona Lisa");
expectType("rhymes-day", "dya", "invalid"); // exact prompts never suggest
expectType("europe", "Austrailia", "invalid");
expectType("planets", "pluto", "trap");
expectType("planets", "banana", "invalid");
expectAnswer("europe", "the netherlands", "Netherlands");
expectAnswer("europe", "UK", "United Kingdom");
expectType("europe", "Australia", "trap");
expectAnswer("shakespeare", "romeo & juliet", "Romeo and Juliet");
expectAnswer("shakespeare", "Tempest", "The Tempest");
expectAnswer("cocktails", "Piña Colada", "Pina Colada");
expectAnswer("body-parts", "eyes", "Eye");
expectAnswer("fruit", "strawberries", "Strawberry");
expectAnswer("numbers", "7", "7");
expectAnswer("numbers", "seven", "7");
expectType("rhymes-cat", "cot", "invalid");
expectType("rhymes-cat", "cat", "trap");
expectAnswer("letters", "q", "Q");
expectType("ball-sports", "badminton", "trap");
expectAnswer("indices", "S&P 500", "S&P 500");
expectAnswer("beatles", "ringo", "Ringo Starr");

// --- survival runs: a year of daily runs, 60 rounds deep each ---
var start = new Date(2026, 11, 26);
var catUse = {};
for (var d = 0; d < 365; d++) {
  var key = E.localDateKey(new Date(start.getTime() + d * 86400000));
  var run = E.createDailyRun(CATS, key);
  var prev = null;
  for (var r = 1; r <= 60; r++) {
    var s = run.get(r);
    check(s.round === r, key + ": round numbering");
    check(s.category.id !== (prev && prev.category.id), key + " r" + r + ": same category twice in a row");
    check(s.master.length === s.masterCount, key + " r" + r + ": master count mismatch");
    check(s.category.size - s.masterCount >= 2, key + " r" + r + ": fewer than 2 safe answers");
    check(s.category.size >= E.minPool(r), key + " r" + r + ": pool too small");
    catUse[s.category.id] = (catUse[s.category.id] || 0) + 1;
    prev = s;
  }
  var again = E.createDailyRun(CATS, key);
  check(JSON.stringify(run.rounds.slice(0, 30).map(function (x) { return [x.category.id, x.master]; })) ===
        JSON.stringify(Array.from({ length: 30 }, function (_, i) { var x = again.get(i + 1); return [x.category.id, x.master]; })),
        key + ": run not deterministic");
}
// zap share must rise every round until the cap
for (var z = 2; z <= 30; z++) check(E.zapFraction(z) >= E.zapFraction(z - 1), "zap fraction should never drop");
check(E.zapFraction(1) < 0.1 && E.zapFraction(40) <= 0.85, "zap fraction range");
// endless survival runs (random seeds) also hold up deep into a run
for (var t = 0; t < 50; t++) {
  var sr = E.createSurvivalRun(CATS, "survival-test-" + t, "2027-06-01");
  for (var q = 1; q <= 80; q++) { var x = sr.get(q); check(x.category.size - x.masterCount >= 2, "survival r" + q + ": too few safe answers"); }
}
// daily runs stay fresh: the first 8 rounds rarely repeat yesterday's categories
var prevIds = null, overlap = 0;
for (var dd = 0; dd < 120; dd++) {
  var k2 = E.localDateKey(new Date(start.getTime() + dd * 86400000)), dr = E.createDailyRun(CATS, k2);
  var ids = [1, 2, 3, 4, 5, 6, 7, 8].map(function (i) { return dr.get(i).category.id; });
  if (prevIds) overlap += ids.filter(function (id) { return prevIds.indexOf(id) !== -1; }).length;
  prevIds = ids;
}
check(overlap / 119 < 0.75, "daily runs repeat yesterday's categories too often (" + (overlap / 119).toFixed(2) + ")");
// restoring a saved run keeps the categories it was played with, even if the list changed
var orig = E.createDailyRun(CATS, "2027-03-01"), played = [1, 2, 3].map(function (i) { return orig.get(i).category.id; });
var restored = E.createDailyRun(CATS.slice().reverse(), "2027-03-01", { prefix: played });
check([1, 2, 3].every(function (i) { return restored.get(i).category.id === played[i - 1]; }), "prefix restore");
// restoring a run from its saved category ids reproduces it EXACTLY: same prompts, same hands, same future rounds
function sameRound(x, y) { return x.category.id === y.category.id && x.master.join() === y.master.join(); }
var restoreFails = 0;
for (var rs = 0; rs < 200; rs++) {
  var played = 1 + (rs % 7);
  var mk = rs % 2 ? function (o) { return E.createSurvivalRun(CATS, "restore-" + rs, "2027-01-15", o); }
                  : function (o) { return E.createDailyRun(CATS, E.localDateKey(new Date(start.getTime() + rs * 86400000)), o); };
  var a1 = mk(), prefixIds = [];
  for (var pr = 1; pr <= played; pr++) prefixIds.push(a1.get(pr).category.id);
  var b1 = mk({ prefix: prefixIds });
  for (var cr = 1; cr <= played + 6; cr++) if (!sameRound(a1.get(cr), b1.get(cr))) { restoreFails++; break; }
}
check(restoreFails === 0, "restoring a saved run changed its rounds in " + restoreFails + "/200 runs");
// every listed answer obeys its prompt's own rule
CATS.forEach(function (c) {
  if (c.rule) c.answers.forEach(function (a) { check(!E.checkRule(c, a.name), c.id + ": listed answer " + a.name + " breaks the prompt's rule"); });
});
// rules, traps and suggestions the professor flagged
check(E.checkRule(byId["city-ends-a"], "Berlin"), "Berlin doesn't end in A");
check(!E.checkRule(byId["city-ends-a"], "Addis Ababa"), "Addis Ababa does");
check(E.checkRule(byId["rhymes-cat"], "Dog"), "Dog doesn't rhyme with cat");
check(!E.checkRule(byId["rhymes-day"], "Café") && !E.checkRule(byId["rhymes-day"], "Ballet") && E.checkRule(byId["rhymes-day"], "Night"), "rhymes with DAY");
check(E.checkRule(byId["number-films"], "Titanic") && !E.checkRule(byId["number-films"], "Se7en"), "number in the title");
check(m("wheels-not-car", "Car").type === "trap", "a car isn't a non-car");
["Pep Guardiola", "Jurgen Klopp"].forEach(function (x) { check(m("footballers", x).type !== "trap", x + " played professionally: no trap"); });
check(m("olympic-sports", "Cricket").type !== "trap", "cricket was Olympic in 1900 and is back in 2028: no trap");
check(m("economists", "Rachel Reeves").type !== "trap", "Rachel Reeves was a Bank of England economist: no trap");
check(m("christmas-songs", "Merry Christmas Everybody").answer.name === "Merry Xmas Everybody", "Slade, not Shaky");
check(m("composers", "Ludwig van Beethoven").answer.name === "Beethoven", "full names count as the listed composer");
check(m("famous-ships", "RMS Titanic").answer.name === "Titanic" && m("london-landmarks", "Elizabeth Tower").answer.name === "Big Ben", "other names");
check(m("four-letter-countries", "Eire").type === "answer" && m("pixar", "Hoppers").type === "answer" && m("pixar", "Toy Story 5").type === "answer", "up-to-date closed lists");
check(m("breakfast", "Fried mushrooms").answer.name === "Mushrooms" && m("breakfast", "Tomato sauce").answer.name === "Ketchup", "full English aliases");
check(m("pixar", "Toy Story 6").type === "invalid", "Toy Story 6 is not a typo of Toy Story 5");
var ron = m("footballers", "Ronaldo"), congo = m("africa", "Congo"), dom = m("central-america", "Dominican");
check(ron.type === "suggest" && ron.answers.length === 2, "Ronaldo: which one?");
check(congo.type === "suggest" && congo.answers.length === 2, "Congo: which one?");
check(dom.type === "suggest" && dom.answers.map(function (a) { return a.name; }).indexOf("Dominican Republic") !== -1, "Dominican: offers the Dominican Republic");
// v2 rules: the wizard never holds the bottom third of his list
for (var bt = 0; bt < 120; bt++) {
  var brun = E.createSurvivalRun(CATS, "bottom-" + bt, "2027-06-01");
  for (var br = 1; br <= 40; br++) {
    var bround = brun.get(br), cut = Math.ceil(bround.category.size * 2 / 3);
    bround.master.forEach(function (i) { check(i < cut, bround.category.id + " round " + br + ": zapped #" + (i + 1) + " of " + bround.category.size); });
  }
}
check(E.rulesFor("2026-12-26") === 1 && E.rulesFor("2026-12-27") === 2, "new rules start at midnight on the 27th");
// v2 rules: editing one prompt's list can only change the hands of that prompt's rounds, never anyone else's
(function () {
  var day = "2027-01-10", before = E.createDailyRun(CATS, day), edited = before.get(3).category.id;
  var cats2 = CATS.map(function (c) {
    if (c.id !== edited) return c;
    var raw = { id: c.id, emoji: c.emoji, prompt: c.prompt, day: c.day, closed: c.closed,
      answers: c.answers.map(function (a) { return a.names.join("|"); }).concat(["Something brand new"]) };
    return E.prepareCategory(raw);
  });
  var after = E.createDailyRun(cats2, day);
  for (var r = 1; r <= 40; r++) {
    var x = before.get(r), y = after.get(r);
    check(x.category.id === y.category.id, "round " + r + ": same prompt after another prompt's list changed");
    if (x.category.id !== edited) check(x.master.join() === y.master.join(), "round " + r + ": same hand after " + edited + "'s list changed");
  }
})();
check(E.fits(byId["transport"], "The Segway is a two-wheeled, self-balancing personal transporter"), "Segway is transport");
check(E.fits(byId["body-parts"], "Navel: a hollowed area on the abdomen"), "the belly button is a body part");
check(!E.fits(byId["christmas-songs"], "Dog: the dog is a domesticated descendant of the wolf"), "a dog is not a Christmas song");
// ⚡ and ⌛ mean "zapped" and "out of time" in the share row, so no prompt can use them
CATS.forEach(function (c) { check(!/⚡|⌛|🟩/.test(c.emoji), c.id + ": emoji " + c.emoji + " is reserved for the share row"); });
// a day's fresh prompts open with a crowd-pleaser and avoid back-to-back styles where possible
pinned.map(function (c) { return c.day; }).filter(function (d, i, all) { return all.indexOf(d) === i; }).forEach(function (day) {
  var fr = E.orderFresh(CATS.filter(function (c) { return c.day === day; }), day);
  var st = fr.map(E.styleOf);
  check(st[0] === "category" || st[0] === "thing", day + ": fresh prompts should open with an open, non-word prompt");
  var counts = {}; st.forEach(function (x) { counts[x] = (counts[x] || 0) + 1; });
  var maxC = Math.max.apply(null, Object.keys(counts).map(function (k) { return counts[k]; }));
  var repeats = st.filter(function (x, i) { return i && x === st[i - 1]; }).length;
  check(repeats <= Math.max(0, 2 * maxC - st.length - 1), day + ": " + repeats + " back-to-back repeats of a style: " + st.join(","));
});
// the wizard holds the OBVIOUS answers: the top answer is in his hand far more often than the bottom one
(function () {
  var fr = byId.fruit, top = 0, bottom = 0;
  for (var t = 0; t < 3000; t++) {
    var h = E.masterPick(fr, E.masterCount(5, fr.size), E.mulberry32(t));
    if (h.indexOf(0) !== -1) top++;
    if (h.indexOf(fr.size - 1) !== -1) bottom++;
  }
  check(top > 1500 && bottom < 60, "round 5 hands should favour the obvious answers (top " + top + ", bottom " + bottom + " of 3000)");
})();
// the wizard's prediction is the first round where the most obvious answer is in his hand
var pr = E.createDailyRun(CATS, "2027-02-02"), pRound = E.prediction(pr);
check(pRound >= 1 && pr.get(pRound).master.indexOf(0) !== -1, "prediction round holds the top answer");
for (var q2 = 1; q2 < pRound; q2++) check(pr.get(q2).master.indexOf(0) === -1, "prediction is the FIRST such round");
// the clock gets shorter, but never silly
check(E.timeLimit(1) === 30 && E.timeLimit(10) === 21 && E.timeLimit(50) === 10, "time limits");
console.log("Daily overlap with yesterday (first 8 rounds): " + (overlap / 119).toFixed(2) + " categories/day");
check(E.puzzleNumber("2026-12-26") === 1, "puzzle #1 date");
check(E.puzzleNumber("2027-01-01") === 7, "puzzle #7 date");

console.log(CATS.length + " categories, " + CATS.reduce(function (a, c) { return a + c.size; }, 0) + " answers");
console.log("ZAP share of a 30-answer list by round:", [1, 5, 10, 15, 20, 25, 30].map(function (r) { return "r" + r + "=" + Math.round(100 * E.masterCount(r, 30) / 30) + "%"; }).join(" "));
var unused = CATS.filter(function (c) { return !catUse[c.id]; }).map(function (c) { return c.id; });
if (unused.length) console.log("Never used in a year of runs:", unused.join(", "));

if (failures) { console.error("\n" + failures + " failure(s)"); process.exit(1); }
console.log("All tests passed.");
