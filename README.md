# PassTheMaster 🧙⚡

A pixel-art survival word game. Outrun the wizard.

Each round gives you a category ("Name a fruit", "Name a US state", "Name a famous economist"...).
Type any answer that fits, **but some answers are secretly the wizard's ZAP answers**. Say one and
he raises his staff and fries you with lightning. Survive and you run on to the next round.

It never ends, but every round a bigger share of the answers are ZAPs:

| Round | 1  | 5   | 10  | 15  | 20  | 25+ |
|-------|----|-----|-----|-----|-----|-----|
| ZAP % | 5% | 19% | 37% | 54% | 72% | 85% |

The wizard favours the obvious answers, so think weird.

**Beat the clock.** You get 30 seconds in round 1, a second less each round, never under 10. Run out and you're zapped.
The clock runs on timestamps, so refreshing or wandering off to Google doesn't pause it.

**The spellbook.** When the game runs as a claude.ai artifact, answers that aren't on the wizard's list
get judged by Claude. If your answer genuinely fits, it counts, and since it wasn't one of the wizard's
picks, it's safe. Elsewhere (e.g. GitHub Pages) only the built-in answer lists are used.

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
| `js/categories.js` | All categories and accepted answers (89 categories, ~4,400 answers) |
| `js/sprites.js` | Wizard / hero / skeleton pixel maps (**generated**) |
| `js/game.js` | UI, animation, chiptune sound effects, saving |
| `tools/sprites.py` | Draws the sprites. Edit this, then run `python3 tools/sprites.py` |
| `tests/run.js` | Data + engine tests: `node tests/run.js` |
| `fonts/` | Press Start 2P and VT323 (SIL Open Font License, see the OFL files) |

## Adding a category

Add an entry to `js/categories.js`:

```js
{
  id: "planets", emoji: "🪐", prompt: "Name a planet in our solar system",
  answers: ["Mars", "Earth", "Jupiter", /* ...most obvious first... */ "Uranus"],
  traps: { "Pluto": "Pluto got demoted in 2006. Keep up." }
}
```

- Each answer is `"Main name|alias|alias"`. Matching ignores case, accents, punctuation and a leading "the", and forgives small typos.
- **Put the most obvious answers first.** The wizard is ~4x more likely to hold those.
- `traps` are tempting wrong answers that get a custom roast instead of "not valid".
- `exact: true` turns off typo tolerance (good for short words, letters and numbers).
- Categories with few answers only appear in early rounds.

Run `node tests/run.js` afterwards. It catches duplicate answers and checks a year of runs.
