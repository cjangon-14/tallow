# Tallow

**Keep the lamp lit until dawn.** Tallow is a horror survival roguelike that runs in the browser. You carry the last lamp in a parish where the sun has stopped coming up, your weapons work by themselves, and everything you put down leaves behind the fat that keeps your light burning.

![A keeper in a circle of lamplight, surrounded by the congregation](docs/late.jpg)

> **Content warning:** body horror, blood, sudden loud noises, jump scares and flickering light. The game says so before it starts, and flashes, jump scares, screen shake and volume can all be turned down or off.

## Playing

| | |
|---|---|
| **Move** | WASD or arrow keys, or press anywhere and drag (mouse or thumb) |
| **Choose an upgrade** | Click, tap, or 1 / 2 / 3. R redraws, B banishes |
| **Pause** | Esc, P or the button. It also pauses when you look away. **Leave it for later** keeps the night on this device |

A night lasts eight minutes, with the place's own boss in the middle and the same one always at the end. You will probably not finish the first one.

- **16 weapons**, each with a five-part bar. Every part adds something new and changes how the weapon looks. Fill it while carrying the right charm and the weapon evolves, and then there is a second, golden bar to fill
- **8 weapon pairs** that do something extra when carried together, and grow into something stronger once both have evolved, and a **mastery** for every weapon that grows with each enemy it kills
- **25 relics** in four rarities, from common to legendary, found in chests out in the dark, and a map to find them by. Crowned enemies carry three, and you keep two
- **28 kinds of enemy, crowned elites and 8 bosses**, each with a second phase. Three of the enemies only come out after the first dawn, for anybody who thinks they can stand still. Sixteen of the enemies belong to a single place, and the order they come in changes each night
- **5 places**, picked at random: the Churchyard, the Sunken Fen and its deep water, the Rendering House, where the floor burns, the Board School, where chalk rings keep things out, and the Martinmas Fair, where the roundabouts start by themselves
- **Something you cannot hurt**, which walks after you until it gives up
- **Two companions**, a dog and a child with a lantern, who help you, get better at it the more nights they come home from, and can be lost
- **A way to finish it**: see the dawn in the first three and find their torn pages, and you can climb the works chimney, with hot wax rising behind you, to one of two endings
- **A guided first night**, with hints that appear only when they are needed
- **Graves, bells and shrines** to risk something at, and **cursed relics** you can refuse
- **38 goals**, some of which unlock new relics, charms and keepers
- **Ten nights**, opened one at a time, each adding a rule to the ones before it
- **A journey** for anyone who will not go in at dawn: the same eight minutes again, somewhere else, for as long as you can last. See the dawn in all five places in one night and there is a third ending
- **A job in every place** and **two stalls at the fair**, for anybody with a minute to spare
- **32 torn pages** that tell what happened, found in the dark or carried by the great ones
- **A daily night**, the same for everyone, with one scored try and a result to share
- **Boss Night**, six bosses one after another, with a leaderboard for each week
- **A parish register** to fill with everything you meet and find
- **9 short-lived blessings**: double damage, speed, XP, range or attack speed, half the skill cooldown, a shield, life steal and a freeze
- **Night events**: fog, a hungry minute, falling tallow, and a funeral you can rob
- **7 keepers**, each with ten levels to learn, a second weapon to start with, and a skill of their own that turns into one of three things, 8 omens that bend the rules of a run, 5 vows that make it harder for more stubs, and permanent upgrades bought between runs
- Every enemy winds up before it attacks, and stopping it in time calls the blow off
- Best runs, progress and settings are saved in the browser. **Settings → Move progress** gives you a code or a file to carry them to another device

![Level-up choices, nailed to leather](docs/offers.jpg)

## The idea

Most survivor games make the crowd the threat. I wanted the **dark** to be the threat, and the crowd to be what lives in it.

So the light is the health bar that matters. The lamp burns down constantly. Tallow is both experience *and* lamp oil, and it lies wherever things died, which is usually out at the edge. As the lamp runs low the circle shrinks and everything outside it speeds up. Several enemies are built on that rule: Snuffers go for the lamp and put a bell over it, and the Stillfolk are frozen while your light is on them and run when it is not.

![The lamp nearly out, health draining from the heart, and the Long Deacon standing over you](docs/gutter.jpg)

### Pacing the fear

A scare that happens constantly is just noise. A small **director** (`js/engine/director.js`) tracks how much trouble you are in and spends scares carefully: quiet, a cue, the thing itself, then room to breathe. It slows down when you are struggling and never interrupts a boss.

- Three knocks from one side mean something is coming from that side
- Whispers come about two seconds before the lamp gutters
- Sometimes every sound stops, everything stands still, and all of them look at you
- The full-screen scare happens at most twice a night

The cues are honest, so listening is a skill. Captions give the same information, with directions, to anyone playing without sound.

## How it is built

Plain ES modules, a 2D canvas and the Web Audio API. **No dependencies, no build step, no image or sound files.** Every figure, icon, scrap of leather and scrap of skin is drawn in code when the page loads, and every sound is synthesised.

The only files it borrows are two typefaces, both under the SIL Open Font License (texts in `fonts/`): Pirata One by Rodrigo Fuenzalida and Nicolas Massi, and IM Fell DW Pica by Igino Marini.

```
js/engine/   The rules. No DOM, no audio, no clock. Seeded, so a run can be replayed.
js/render/   Figures, the seven places, leather, skin, the heart and the lantern, all drawn in code
js/audio.js  Drones, heartbeat, whispers, knocks, bells and a choir
js/ui.js     Menus and heads-up display (ordinary HTML, usable by keyboard)
js/pad.js    Controllers: walking, the skill, and moving through the menus
js/text.js   Everything the parish says
```

Some decisions worth explaining:

- **Why no game engine or WebGL?** Hundreds of pre-rendered sprites is work a 2D canvas already does well, and it keeps the project readable end to end.
- **Darkness is a separate, tiny canvas.** It is filled with near-black at a fifth of the resolution, has soft holes burned in it for the lamp, embers and candles, and is stretched over the scene. Dozens of lights cost almost nothing.
- **The rules never touch the browser.** That lets a script play whole nights in seconds, which is how the difficulty was tuned and how I found that overlapping patches of Grave Salt were doing several times the damage of any other weapon.
- **Fixed 60 Hz steps with interpolated drawing**, so the game plays the same on a 60 Hz phone and a 144 Hz monitor.
- **Resolution drops only if it helps.** If frames are slow the renderer lowers its resolution, checks whether that worked, and puts it back if it did not.

## The board and online saves

The daily night, the weekly challenge and Boss Night each have a leaderboard. Progress can be kept online too. These are the only parts of the game with a server: a Cloudflare Worker and a D1 (SQLite) database, all in `server/`.

- **Private by design.** There are no accounts. Names are typed or picked, checked for rude words on the server, and shown to everyone. A row holds the night, the name, the result and a random number, and is deleted after 30 days, or eight weeks for the weekly challenge and Boss Night.
- **Two people can share a name, never a number.** The database refuses the same pair twice, even at the same moment.
- **Six words instead of an account.** The browser works out a key from them with PBKDF2 and sends only that, so the words themselves are never stored anywhere but the player's device.
- **The browser's save comes first.** Every online save carries a version, so an old copy cannot replace a newer one. If two devices have both moved on, the player chooses.
- **Scores are checked, not proved.** The server works the score out again from its parts and refuses what does not add up. A careful cheat could still get in, because the game runs in the player's browser.
- **The game does not depend on it.** If the board is down, everything else works.
- **Nothing is counted twice.** How many scores there are in each band, and each player's week, are kept up to date as scores come in, in the same step as the score itself. A new score on a board of 100,000 reads fewer than 2,000 rows and writes about 10. A page that was read in the last 15 seconds is used again.
- **Limits are for floods, not crowds.** Phones on one network can share an address, so one address may ask 600 times a minute, one player 30 times, and 60 new players or saves can come from one address. A night holds 200,000 scores, and there is room for 200,000 saves.

`npm run board` starts it on your own computer, next to `npm run dev`. To put it online:

```sh
cd server
npx wrangler login
npx wrangler d1 create tallow-board --binding DB --update-config
npx wrangler d1 execute tallow-board --remote --file=schema.sql
npx wrangler deploy
```

Run the last two again whenever `server/` or `js/names.js` changes, in that order. The first adds what is missing and counts the totals again from the scores, so it also puts them right if they are ever wrong. Old scores are cleared out once a day.

To take a name off the board, `npm run takedown -- "Some Name" 123` prints the command to run. The player keeps their scores as Nameless and cannot choose another name.

Then put the address it prints in `LIVE` in `js/board.js`.

## Installing and offline play

`sw.js` keeps one whole version of the game on the device and serves it from there, so files from two versions are never mixed. A new version is fetched in the background and only takes over when the player is not in the middle of a night. `npm run check` fails if its list of files or build name is out of date. It is off on localhost unless the address has `?sw`.

## Running it

Any static server works, including one that hosts the game in a subfolder. With Node 22.13 or newer:

```sh
npm run dev      # http://localhost:4180
npm test         # rules, upgrades, bosses, saves
npm run offline  # after changing the changelog or anything the game loads: writes the in-game notes and updates installed copies
npm run check    # every script parses, every linked file exists
npm run sim -- --runs=20 --keeper=maud --night=0 --verbose   # play nights without a browser
```

Opening the game with `?dev` adds `window.tallow`, with an autopilot (`tallow.bot()`), a speed control (`tallow.speed(4)`) and `tallow.skip(seconds)`.

## Credits

Design, code, art, sound and writing are original to this project. The genre owes a debt to *Vampire Survivors* and *Survivor.io*; no names, art or designs are taken from either.

## Copyright

Copyright (c) 2026 Cj Angon. All rights reserved. The source is here to be read, not reused: you may not copy, host, sell or republish the game or any part of it without permission. See [LICENSE](LICENSE). The typefaces belong to their own authors.
