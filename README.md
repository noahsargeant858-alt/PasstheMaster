# PassTheMaster 🧙⚡

A pixel-art survival word game. Outrun the wizard.

Each round gives you a category ("Name a fruit", "Name a US state", "Name a famous economist"...).
Type any answer that fits, **but some answers are secretly the wizard's ZAP answers**. Say one and
he raises his staff and fries you with lightning. Survive and you run on to the next round.

It never ends, but every round the wizard holds a bigger share of his list:

| Round | 1  | 5   | 10  | 15  | 20  | 25+ |
|-------|----|-----|-----|-----|-----|-----|
| ZAP % | 5% | 19% | 37% | 54% | 72% | 85% |

His list is only the *obvious* answers, so think weird.

**No answer dictionaries.** Each prompt lists only the wizard's 20–40 obvious answers. Anything else
you type is judged live by Claude (see the spellbook below). Closed sets like the planets or days of the week
still list every answer, because there are no others.

**"Did you mean…?"** Close to an answer, like a typo or just a surname? The wizard asks "Did you mean Last Christmas?"
before anything counts. You can confirm, or insist on what you typed.

**Beat the clock.** You get 30 seconds in round 1, a second less each round, never under 10. Run out and you're zapped.
The clock runs on timestamps, so refreshing or wandering off to Google doesn't pause it.

**The spellbook.** When the game runs as a claude.ai artifact, answers that aren't on the wizard's list
get judged by Claude. If your answer genuinely fits, it counts, and since it wasn't one of the wizard's
picks, it's safe. Elsewhere (e.g. GitHub Pages) there's no judge, so off-list answers count on your honour.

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
- **Put the most obvious answers first.** The wizard is ~4x more likely to hold those.
- `traps` are tempting wrong answers that get a custom roast instead of "not valid".
- `exact: true` turns off suggestions (good for short words, letters and numbers).
- Categories with few answers only appear in early rounds.

Run `node tests/run.js` afterwards. It catches duplicate answers and checks a year of runs.
