// Writes js/categories.js in its standard layout: node tools/build-prompts.js
var fs = require("fs");
function q(s) { return JSON.stringify(s); }
function wrap(items, indent) {
  var lines = [], line = "";
  items.forEach(function (it, i) {
    var piece = q(it) + (i < items.length - 1 ? ", " : "");
    if ((indent + line + piece).length > 118 && line) { lines.push(line.replace(/ $/, "")); line = ""; }
    line += piece;
  });
  if (line) lines.push(line);
  return lines.map(function (l) { return indent + l; }).join("\n");
}
function emit(cats) {
  var out = [];
  out.push("/*\n * PassTheMaster — prompts.\n *\n * Each prompt only lists the WIZARD'S answers: the obvious ones he might be holding, most obvious first.\n" +
    " * Anything else a player types is judged live by Claude (the spellbook), so these are not full dictionaries.\n" +
    " * Exception: `closed: true` prompts have a small, fixed set of answers (planets, days of the week...),\n" +
    " * and the list IS the full set, so nothing needs judging.\n *\n" +
    " * \"Main name|alias|alias\". `traps` get a custom roast instead of a plain \"not valid\".\n" +
    " * `exact: true` turns off typo suggestions (short words, rhymes). `day: \"YYYY-MM-DD\"` makes a\n" +
    " * prompt open that day's Daily Run (fresh prompts land here every night), after which it joins Survival.\n" +
    " * `rule: {re, text}` is a hard pattern every answer must match (checked on the answer with spaces and\n" +
    " * punctuation stripped, e.g. \"a$\" for \"ends with A\"). `fit` lists words a real answer's Wikipedia\n" +
    " * summary should mention (\"dinosaur\", \"theropod\"...), used to sanity-check answers when there's no spellbook.\n */\n" +
    "(function (root) {\n  \"use strict\";\n\n  var CATEGORIES = [");
  cats.forEach(function (c, i) {
    var head = "    { id: " + q(c.id) + ", emoji: " + q(c.emoji) + ", prompt: " + q(c.prompt);
    if (c.day) head += ", day: " + q(c.day);
    if (c.closed) head += ", closed: true";
    if (c.exact) head += ", exact: true";
    var s = head;
    if (c.rule) s += ",\n      rule: { re: " + q(c.rule.re) + ", text: " + q(c.rule.text) + " }";
    if (c.fit && c.fit.length) s += ",\n      fit: [\n" + wrap(c.fit, "        ") + "\n      ]";
    s += ",\n      answers: [\n" + wrap(c.answers, "        ") + "\n      ]";
    if (c.traps && Object.keys(c.traps).length) {
      s += ",\n      traps: {\n" + Object.keys(c.traps).map(function (k) { return "        " + q(k) + ": " + q(c.traps[k]); }).join(",\n") + "\n      }";
    }
    out.push(s + "\n    }" + (i < cats.length - 1 ? "," : ""));
  });
  out.push("  ];\n\n  if (typeof module !== \"undefined\" && module.exports) module.exports = CATEGORIES;\n  else root.PTM_CATEGORIES = CATEGORIES;\n})(typeof window !== \"undefined\" ? window : this);\n");
  return out.join("\n");
}
module.exports = emit;
if (require.main === module) {
  // Reformat js/categories.js in place (e.g. after adding prompts): node tools/build-prompts.js
  var file = require("path").join(__dirname, "..", "js", "categories.js");
  delete require.cache[file];
  fs.writeFileSync(file, emit(require(file)));
}
