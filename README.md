[![make.fun · best-card-game-20261218-0000](https://make.fun/badge/best-card-game-20261218-0000.svg)](https://make.fun/bounty/best-card-game-20261218-0000?utm_source=github&utm_medium=readme&utm_campaign=best-card-game-20261218-0000)
[![rank](https://make.fun/badge/best-card-game-20261218-0000/mumuAP/tidebound-card-game/rank.svg)](https://make.fun/bounty/best-card-game-20261218-0000/leaderboard?utm_source=github&utm_medium=readme&utm_campaign=best-card-game-20261218-0000)
[![reward](https://make.fun/badge/best-card-game-20261218-0000/mumuAP/tidebound-card-game/reward.svg)](https://make.fun/bounty/best-card-game-20261218-0000/leaderboard?utm_source=github&utm_medium=readme&utm_campaign=best-card-game-20261218-0000)

# Tidebound · 潮汐罗盘

A single-player card duel against the Corsair. Take seven clashes or reduce the other ship's hull to zero. Both ships start with 15 hull.

![Tidebound in play](screenshots/01-table-battle.jpg)

## Play

Run `node serve.ts` with Node.js 22.18+ and open [the local table](http://127.0.0.1:8080/). Any static server rooted at `game/` works. No build, packages or external assets are needed.

Click a card or press **1–5** to play. Hover or focus a card to preview the outcome. **Space** confirms or advances, **M** toggles sound, **R** deals a new game and **?** in the top corner opens the handbook.

The Corsair commits first. Higher ranks win at Flood, lower ranks at Ebb. At Slack the lead suit takes priority, then the card closest to five wins. Each win earns one point and deals two damage, or three if the winning card matches the lead. Ties score nothing.

After each clash, add the two cards’ arrows to the compass, capped at −3 and +3. The lead rotates through Anchor, Shell, Star and Wave. An event overrides both arrows. In priority order, Lighthouse holds the tide, Maelstrom reverses it (zero becomes −3), High Swell sets +3, and Dead Calm sets zero.

## Competition output

From the repository root in PowerShell, run the following to copy the game and the four browser screenshots and generate the official dossier.

```powershell
$env:MAKEFUN_OUTPUT_DIR = './out'
node main.ts
```

Entry for make.fun’s *Make the best card game* (`best-card-game-20261218-0000`). MIT licensed.
