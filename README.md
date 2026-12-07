# Naruto Character Wheel

A spin-the-wheel page made like the Naruto wheel videos on TikTok. You spin each wheel yourself. It spins for about 4 seconds, shows ??? until it lands, and then the next wheel comes up. At the end you see your stats and a nickname, like "Bro is called “The Swift Horizon” with that speed 😭".

Open `index.html` in any browser. It is one file, with no install and no build step.

## How it works

- Press **SPIN** (or Space), tap the wheel, or flick it with your finger or mouse.
- Slices are sized by how likely they are. "No" and "None" get big slices; rare things like Rinne Sharingan, Ten tails or Planet level get tiny ones.
- Many results give points, shown on a card between spins, for example "+3 Chakra, +2 Jutsu mastery". The 8 stats are Strength/Durability, Speed, Chakra, Jutsu mastery, Taijutsu, Genjutsu, IQ and Weapon mastery.
- Level wheels (Strength/Durability, Speed and the others) show your points so far under the ???.
- The other buttons turn the sound on or off and start over. Starting over in the middle needs two taps.
- At the end, **Spin again** starts a new character. **Copy result** copies everything as text.

## The wheels

Clan, Another clan?, Village, Homeland, Era, Rank, How old are you? (an age range, then the exact age), Sensei, Chakra natures? (how many), Which chakra natures? (spun once for each), Kekkei Genkai, Dōjutsu, Summoning, Indra or Ashura?, Jinchūriki, Sage Mode, Fighting Style, Weapon, Legendary Weapon, Ninja Gear, Signature Jutsu, Elemental Jutsu, Taijutsu Move, Forbidden Jutsu, Special Trait and Weakness.

Then the level wheels: Weapon mastery, Jutsu Mastery, Combat skill/Tai Jutsu, Genjutsu skill, Chakra reserves, IQ, Battle IQ, Strength/Durability and Speed.

Bonus wheels show up only when they fit what you spun:

- Special eyes: how you got your eyes.
- Sharingan: your Sharingan level. A Mangekyō then adds your Mangekyō power and Susanoo colour.
- Byakugan: your Byakugan level.
- Rinnegan: your Rinnegan power.
- A tailed beast: your bond with it.

An Uchiha is much more likely to get a Sharingan, a Hyūga a Byakugan, and so on.

To change a wheel, edit its `items` list near the top of the script in `index.html`. A number after a name, like `['No', 16]`, makes that slice bigger. Points live in the `BON` table just below.

This is a non-commercial fan project. Naruto belongs to Masashi Kishimoto, Shueisha and their licensors.
