# What makes a good "name a…" prompt

Research notes behind PassTheMaster's prompts, from December 2026.

## How Krillion does it

Krillion is a daily game: 7 prompts, 25 seconds each, and rarer answers score more.
We studied a public, unofficial dataset of its first 1,091 daily prompts
(github.com/Microhx/krillion-answers). That dataset asks not to be used to build a competing
game, so **nothing from it is in PassTheMaster**: we only counted patterns.

- **It does keep answer lists.** The median prompt has an answer sheet of about 209 entries.
  The biggest have tens of thousands, up to about 195,000.
- **The big lists come from public databases**, and the prompt gives the source away:
  "(100+ IMDb votes)", "listed on MAL", "100,000 ratings on the App Store",
  "over a billion streams on Spotify". The qualifier tells players, and the game,
  where the line is.
- **Rarity is the scoring.** Answers sit in tiers, from common ones ("plankton", 10 points)
  to a single "One in a Krillion" (100 points). Since December 2026, tiers come from
  how often players actually give each answer.
- **Prompts often say what doesn't count**, for example "(accessories don't count)",
  "(no anime)", "(like a hoop)". That heads off arguments before they start.

### Prompt styles (1,091 daily prompts)

| Style | Share | Example of the style |
|---|---|---|
| Plain, specific category | 65% | a brass instrument, a card game |
| Property: "something that…" | 24% | something used to do laundry |
| Word or letter rule | 3% | a country with both a U and an S |
| Starts with a letter | 2% | an animal starting with K |
| Ends with a letter | 2% | a city ending in O |
| Time rule | 2% | a person who lived before AD 1 |

### Themes: theirs vs ours

| Theme | Krillion | PassTheMaster (133 prompts) |
|---|---|---|
| People & entertainment | 17% | 18% |
| Countries, geography, places | 17% | 14% |
| Food & drink | 12% | 11% |
| Objects, tools, materials | 10% | 13% |
| Animals & nature | 10% | 10% |
| Sports & games | 10% | **5%** (light) |
| Brands, companies, apps | 6% | **3%** (light) |
| Work, money, society | 5% | 8% |
| Science, space, tech | 4% | 3% |
| Words, language, numbers | 4% | **11%** (heavy) |
| Body, health, medicine | 3% | 2% |
| Other | 2% | 3% |

## What we changed because of it

1. **No more full answer dictionaries.** Each prompt now lists only the wizard's answers:
   the 20 to 40 obvious ones he might be holding, most obvious first. A player's answer that
   isn't on his list is judged live by Claude (the spellbook). If it's real, it counts, and
   it's safe, because the wizard can only zap what he thought of. *Closed* prompts
   (planets, days of the week, Full English…) still list everything, because the list is
   the answer set.
2. **"Did you mean…?"** Exact names, aliases and plurals count straight away. Anything only
   close (a typo, a surname) brings up "Did you mean Last Christmas?" with YES and
   NO, I MEANT WHAT I TYPED. The spellbook can make the same suggestion for answers that
   aren't on the list.
3. **More property and twist prompts** (44 new): something with a handle, a city ending in A,
   a country with a Z in it, a film with a number in its title…
4. **Fresh prompts every day.** Each day's Daily Run opens with prompts written for that day,
   then continues through the evergreen ones. After their day, fresh prompts move into Endless Survival.

## Brief for new prompts

- Mix the styles about like Krillion: mostly specific categories, about a quarter
  "something that…", plus a few letter or number rules.
- Cover sports & games and brands more, and word games less.
- Have a clear line ("isn't a car", "summer or winter", "real or fictional"), and add a trap
  for the obvious wrong answer (a manager in "name a footballer").
- Every prompt needs a tempting obvious answer, since that's what the wizard zaps, and a
  long tail of safe answers for players who think sideways.
- UK and student flavour is a feature (Greggs, the Tube, student loans, Liverpool).
- Write the wizard's list most obvious first. Aim for 30, with at least 20.
