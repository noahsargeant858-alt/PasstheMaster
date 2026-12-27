# PassTheMaster 🧙⚡

A pixel-art survival word game. Outrun the wizard.

Each round gives you a category ("Name a fruit", "Name a US state", "Name a famous economist"...).
Type any answer that fits, **but some answers are secretly the wizard's ZAP answers**. Say one and
he raises his staff and fries you with lightning. Survive and you run on to the next round.

It never ends, but every round the wizard holds more of his list. For a typical 30-answer list:

| Round        | 1 | 5 | 10 | 15 | 20+ |
|--------------|---|---|----|----|-----|
| ZAP answers  | 2 | 6 | 11 | 16 | 20  |

His list is only the *obvious* answers, and he holds the most obvious ones far more often, so think weird.
He never holds anything from the bottom third of his list, so even in round 50 there are safe answers
he'd have recognised.

**No answer dictionaries.** Each prompt lists only the wizard's 20–40 obvious answers. Anything else
you type is judged live by Claude (see the spellbook below). Closed sets like the planets or days of the week
still list every answer, because there are no others.

**"Did you mean…?"** Close to an answer, like a typo or just a surname? The wizard asks "Did you mean Last Christmas?"
before anything counts. You can confirm, or insist on what you typed. If a few answers are close ("Ronaldo",
"Congo"), he asks which one you meant.

**Beat the clock.** You get 30 seconds in round 1, a second less each round, never under 10. Run out and you're zapped.
The clock runs on timestamps, so refreshing or wandering off to Google doesn't pause it.

**The spellbook.** When the game runs as a claude.ai artifact, answers that aren't on the wizard's list
get judged by Claude. If your answer genuinely fits, it counts, and since it wasn't one of the wizard's
picks, it's safe. But if it's one of his answers under another name ("Ludwig van Beethoven"), it counts
as that answer, ZAP and all.

**The library.** Elsewhere (e.g. GitHub Pages) there's no spellbook, so the wizard checks Wikipedia instead:
the answer has to exist, be the right kind of thing (a lasagne is not a Christmas song), and not be one of
his own answers in disguise. Then it counts on your honour, and shared scores say "(honour mode)".

**Fresh prompts daily.** Each Daily Run opens with prompts written for that day, and a nightly Claude task
writes more. After their day they join Endless Survival. See [docs/research.md](docs/research.md) for
how the prompts are designed, and how they compare with games like Krillion.

## Modes

- **Daily Run**: the same rounds for everyone that day, one attempt. Share your score. Days walk through
  one long shuffled sequence of categories, so today's early rounds almost never repeat yesterday's.
- **Endless Survival**: random rounds, unlimited runs, chase your high score.

## Playing it

It's a static site with no build step and no dependencies. Open `index.html` in a browser, or serve the folder:

```sh
python3 -m http.server 8000   # then visit http://localhost:8000
```

Works on GitHub Pages as-is.

## Project layout

| Path | What it is |
|------|------------|
| `index.html` | The page |
| `css/style.css` | The pixel-art theme, scene and animations |
| `js/engine.js` | Pure game logic: answer matching, seeded runs, ZAP picks |
| `js/categories.js` | All prompts and the wizard's answer lists (133 prompts) |
| `docs/research.md` | Prompt research and design brief |
| `tools/build-prompts.js` | Rewrites `js/categories.js` in its standard layout |
| `js/sprites.js` | Wizard / hero / skeleton pixel maps (**generated**) |
| `js/game.js` | UI, animation, chiptune sound effects, saving |
| `tools/sprites.py` | Draws the sprites. Edit this, then run `python3 tools/sprites.py` |
| `tests/run.js` | Data + engine tests: `node tests/run.js` |
| `fonts/` | Press Start 2P and VT323 (SIL Open Font License, see the OFL files) |

## Adding a category

Add an entry to `js/categories.js`:

```js
{ id: "has-handle", emoji: "🫖", prompt: "Name something that has a handle", day: "2027-01-04",
  answers: ["Door", "Mug", "Suitcase", /* ...the obvious ones, most obvious first, 20-40 of them... */ "Pram|Buggy"] }
```

- List only the **wizard's** answers: the obvious ones people will say. Claude judges everything else.
- `closed: true` means the list is every possible answer (planets, Spice Girls…). Nothing gets judged.
- `day: "YYYY-MM-DD"` opens that day's Daily Run with the prompt. Leave it out for an evergreen prompt.
- Each answer is `"Main name|alias|alias"`. Matching ignores case, accents, punctuation and a leading "the",
  and near misses get a "Did you mean…?".
- **Put the most obvious answers first.** The wizard holds the top of the list far more often, and he never
  holds anything from the bottom third. Those still count as "on his list" (a near miss!) but are always safe.
- `traps` are tempting wrong answers that get a custom roast instead of "not valid".
- `rule: { re: "a$", text: "It has to END with the letter A." }` is a hard rule for word prompts. `re` is a
  regular expression tested on the answer in lower case without spaces or punctuation. Every listed answer
  must pass it (the tests check).
- `fit: ["city", "town", ...]` are words a real answer's Wikipedia summary would use. On the plain website,
  an answer whose page mentions none of them is "not the right kind of thing". Be generous: a missing word
  rejects a good answer. Leave it out for prompts that aren't a kind of thing ("something with a handle").
- `exact: true` turns off suggestions (good for short words, letters and numbers).
- Categories with few answers only appear in early rounds.

Run `node tests/run.js` afterwards. It catches duplicate answers and checks a year of runs.

Daily runs from 2026-12-27 use the current rules (`rulesFor` in `js/engine.js`): each round's hand is drawn on
its own, so editing one list only changes that prompt's rounds. Earlier days replay with the rules they were
played under.
