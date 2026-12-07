# Shinobi Destiny Wheel

A fan-made character generator set in the Naruto world. You build a shinobi one wheel at a time. There are up to 59 linked, weighted wheels, and each result changes the odds of the wheels after it. When every wheel is decided you get a 21-tab character sheet, a power classification and a growth simulator.

It runs entirely in the browser. `npm run build` produces a single self-contained `dist/index.html`.

## Running it

```bash
npm install
npm run dev        # local dev server
npm run build      # type-check + single-file production build in dist/
npm run typecheck
npm run sim -- 5000 random   # balance simulation: N characters, start mode, optional era
```

## How it works

### Start options

- **Start modes:**
  - Brand-new shinobi
  - Starts weak, grows strong
  - In their prime
  - From a specific era
  - No restrictions
  - Legendary or rare
- **Eras:** Warring States, Founding, Part I, Shippūden, Boruto, or random (the era wheel decides).
- **Probability modes:**
  - **Lore:** canon weights.
  - **Balanced:** the square root of each weight.
  - **Random:** every slice equal, with lore exceptions allowed.
  - **Custom:** a multiplier per rarity tier and per individual outcome.

### Wheels, in order

| Phase | Wheels |
| --- | --- |
| Origins | Era, clan, family standing, village, country |
| Bloodline & genetics | Heritage, second bloodline, purity, mutation, experimentation, **inheritance board** (each clan ability rolls separately) |
| Identity | Gender, age, personality, motivation, distinctive feature, natural aptitude |
| Rank & chakra | Rank, chakra quality, primary nature, number of natures, secondary nature |
| Kekkei genkai | Kekkei genkai, mastery |
| Dōjutsu | Method, eye, donor, one/both eyes, condition, compatibility, surgery, Sharingan stage, two Mangekyō abilities, Susanoo, Byakugan variant (range and blind spot), special ability, evolution, mastery, second dōjutsu |
| Combat | Fighting style, taijutsu style, weapon, weapon quality, gear |
| Special traits | Up to three traits and a flaw |
| Mentors & summons | Trainer (era- and village-appropriate), trainer relationship, summoning contract, summon relationship |
| Sage Mode & tailed beast | Sage Mode, jinchūriki, beast relationship |
| Life & reputation | Defining relationship, reputation, notable achievement |

- **Conditional wheels.** Wheels appear only when they apply. The Sharingan stage wheel needs a Sharingan; the donor wheel needs a transplant.
- **Revalidation.** Changing an earlier result clears any later result that no longer fits, unless that wheel is locked. A locked result that has become invalid is kept, but flagged as a lore exception.

### Every wheel shows

- All of its outcomes, with exact probabilities and rarity.
- Each outcome's modifiers and description.
- A lore-source badge: manga, anime, film, novel, Boruto or original.
- Spin, Stop, Reroll and Lock controls.
- A searchable, sortable outcome table.

### Probability rules

- **Rarity tiers:** Common, Uncommon, Rare, Epic, Legendary, Mythical, Divine and Unique. Each has its own colour, sound and landing animation.
- **Rarity dampening.** Every Epic-or-better power the character already has makes further high-rarity powers less likely. Stacked god-tier builds therefore stay extremely rare unless you switch dampening off or play in No restrictions mode.
- **Bloodline bias.** Clan and genetics drive the odds: an Uchiha is far likelier to roll the Sharingan, a Hyūga the Byakugan. Purity, mixed heritage, recessive genes and mutations all change inheritance chances.
- **Transplant rules:**
  - A non-Uchiha with a Sharingan cannot deactivate it.
  - An ordinary transplant cannot produce the Eternal Mangekyō.
  - The Rinnegan and Tenseigan need their lore prerequisites.
  - Anything that breaks these rules is possible only as a flagged exception.
- **Multiple dōjutsu** are extremely rare. They bring instability penalties and their own synergies.

### Stats and power

- **65 stats** across chakra, body, mind, combat arts, specialised arts, natures, personality and growth.
- **Modifiers:**
  - Types: flat, percentage, synergy (24 positive and 10 negative combinations) and training growth.
  - Diminishing returns above 72; every stat is capped at 100.
  - Mastery multipliers scale the bonuses from eyes, kekkei genkai, weapons, mentors and tailed beasts.
- **Breakdowns.** Tap any stat on the sheet to see every source that changed it.
- **Power categories:** Ninjutsu, Taijutsu, Genjutsu, Intelligence, Speed, Strength, Durability, Chakra, Chakra Control, Battle IQ, Potential and Arsenal.
- **Arsenal** comes from bloodlines and special powers, so classification depends on abilities, not rank alone.
- **Classification:** Academy, Genin, Chūnin, Jōnin, Elite Jōnin, Kage, Strong Kage, Legendary (Sannin), God level.
- **Balance (lore mode, 2,000 random characters):** median overall 35, about 2% reach Kage level or above, and God level needs a godlike arsenal on top of high stats.

### Growth simulation

- Train for 1, 3, 5 or 10 years with a focus.
- Run special arcs: Sage training, Eight Gates, Mangekyō trauma, Eternal Mangekyō transplant, bloodline unlocking, ocular and kekkei genkai mastery, tailed beast reconciliation, a new nature, a new technique, or a Kage succession trial.
- Promotions follow Academy → Genin → Chūnin → Special Jōnin → Jōnin → Elite → Kage Candidate → Kage.
- Age slowly erodes physical stats.
- All training can be undone.

### Saving

- The current character, settings and saved characters persist in `localStorage`.
- Characters can be copied as JSON and imported again.

## Content

| Content | Count | Notes |
| --- | --- | --- |
| Clans | 54 | 14 original clans, each marked as original; includes minor and extinct clans |
| Villages and territories | 24 | |
| Kekkei genkai | 16 | |
| Dōjutsu | 18 | 5 original |
| Jutsu | 276 | Known techniques are derived from bloodline, natures, mentor, style and stats |
| Mentors | 63 | |
| Summons | 22 | |
| Weapons | 38 | |
| Traits | 34 | Plus 27 flaws |

Anime-only, novel, film and original content is labelled throughout.

## Code layout

```
src/data/      lore databases (clans, villages, kekkei genkai, dōjutsu, jutsu, allies, powers, ...)
src/engine/    rng, rarity, stats, step definitions, weighting/generator, calculation, details, growth
src/ui/        wheel canvas, wheel panel, sheet, training, panels, sound, persistence
src/App.tsx    state and actions
scripts/       balance simulation
```

This is a non-commercial fan project. Naruto and Boruto belong to Masashi Kishimoto, Shueisha and their licensors. All visuals here are original: there are no logos, emblems or official artwork.
