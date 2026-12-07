import type { EraId, Rarity, Source } from '../engine/types';

export interface Style {
  id: string;
  label: string;
  rarity: Rarity;
  mods: string;
  desc: string;
  strengths: string[];
  weaknesses: string[];
  focus: string[]; // stat keys emphasised in jutsu selection
}

export const FIGHTING_STYLES: Style[] = [
  { id: 'offense', label: 'Offensive powerhouse', rarity: 'common', mods: 'out+8 str+6 aggr+6 nin+4', desc: 'Overwhelms enemies with relentless attacks.', strengths: ['High damage output', 'Ends fights quickly'], weaknesses: ['Burns chakra fast', 'Vulnerable when on the back foot'], focus: ['nin', 'tai'] },
  { id: 'defense', label: 'Defensive bulwark', rarity: 'uncommon', mods: 'dur+10 endu+8 pat+6 bar+4', desc: 'Outlasts opponents behind walls and counters.', strengths: ['Hard to break', 'Protects allies'], weaknesses: ['Low burst damage', 'Struggles to finish fights'], focus: ['bar', 'earth'] },
  { id: 'close', label: 'Close-range specialist', rarity: 'common', mods: 'tai+10 refl+6 str+4', desc: 'Lives inside the opponent’s guard.', strengths: ['Devastating up close'], weaknesses: ['Kited by long-range users'], focus: ['tai', 'ken'] },
  { id: 'long', label: 'Long-range specialist', rarity: 'common', mods: 'nin+8 shuri+6 per+6 tac+4', desc: 'Engages from a distance and never lets enemies close.', strengths: ['Safe engagements', 'Area control'], weaknesses: ['Weak if cornered'], focus: ['nin', 'shuri'] },
  { id: 'assassin', label: 'Assassin', rarity: 'uncommon', mods: 'spd+8 per+6 ken+6 emo+6 kind-6', desc: 'One strike, one kill, no witnesses.', strengths: ['Lethal first strikes', 'Stealth'], weaknesses: ['Poor in prolonged open fights'], focus: ['ken', 'spd'] },
  { id: 'tactical', label: 'Tactical fighter', rarity: 'uncommon', mods: 'tac+10 strat+6 biq+6 adapt+4', desc: 'Wins by planning several moves ahead.', strengths: ['Outthinks stronger opponents'], weaknesses: ['Raw power is lacking'], focus: ['tac', 'nin'] },
  { id: 'support', label: 'Support ninja', rarity: 'common', mods: 'team+10 bar+6 fuin+4 kind+4', desc: 'Makes the whole squad stronger.', strengths: ['Force multiplier'], weaknesses: ['Weak alone'], focus: ['fuin', 'bar'] },
  { id: 'medical', label: 'Medical ninja', rarity: 'uncommon', mods: 'med+16 ctl+8 aiq+4 kind+4', desc: 'Keeps the team alive; deadly with a chakra scalpel.', strengths: ['Healing', 'Knowledge of anatomy'], weaknesses: ['Must survive to heal'], focus: ['med', 'ctl'] },
  { id: 'sensor', label: 'Sensor ninja', rarity: 'uncommon', mods: 'sens+16 per+8 tac+4', desc: 'Detects chakra at great distances.', strengths: ['Never surprised', 'Superb scouting'], weaknesses: ['Little direct combat power'], focus: ['sens', 'per'] },
  { id: 'allrounder', label: 'All-rounder', rarity: 'uncommon', mods: 'adapt+10 nin+3 tai+3 gen+3 buki+3', desc: 'Competent in every discipline.', strengths: ['No obvious weakness'], weaknesses: ['Master of none'], focus: ['nin', 'tai', 'gen'] },
  { id: 'genjutsu', label: 'Genjutsu specialist', rarity: 'uncommon', mods: 'gen+16 yin+6 ctl+4 str-4', desc: 'Wins in the mind before the fight begins.', strengths: ['Disables without a scratch'], weaknesses: ['Helpless against genjutsu-immune foes'], focus: ['gen', 'yin'] },
  { id: 'ninjutsu', label: 'Ninjutsu specialist', rarity: 'common', mods: 'nin+14 out+4 tai-2', desc: 'A walking arsenal of techniques.', strengths: ['Versatile, powerful jutsu'], weaknesses: ['Chakra-hungry', 'Weak if chakra is sealed'], focus: ['nin'] },
  { id: 'taijutsu', label: 'Taijutsu specialist', rarity: 'uncommon', mods: 'tai+16 str+6 spd+6 nin-4 gen-4', desc: 'Pure martial arts and speed.', strengths: ['Unmatched up close', 'Low chakra cost'], weaknesses: ['Weak at range', 'Genjutsu-vulnerable'], focus: ['tai'] },
  { id: 'weapon', label: 'Weapon specialist', rarity: 'uncommon', mods: 'buki+14 shuri+8 ken+6', desc: 'A storm of steel.', strengths: ['Huge arsenal', 'Precise at any range'], weaknesses: ['Disarmed means defeated'], focus: ['buki', 'shuri', 'ken'] },
  { id: 'puppet', label: 'Puppet master', rarity: 'rare', mods: 'buki+12 ctl+10 cre+8 tac+6 tai-6', desc: 'Fights through chakra threads and battle puppets.', strengths: ['Fights from safety', 'Hidden weapons and poisons'], weaknesses: ['Vulnerable if the body is reached'], focus: ['buki', 'ctl'] },
  { id: 'sealing', label: 'Sealing specialist', rarity: 'rare', mods: 'fuin+16 bar+6 int+4', desc: 'Seals techniques, beasts and people.', strengths: ['Counters overwhelming power'], weaknesses: ['Seals take preparation'], focus: ['fuin', 'bar'] },
  { id: 'infiltration', label: 'Infiltration and espionage', rarity: 'uncommon', mods: 'per+8 tac+6 adapt+6 gen+4', desc: 'Never fights fair, never fights openly.', strengths: ['Intelligence gathering', 'Disguise'], weaknesses: ['Fragile in open battle'], focus: ['gen', 'tac'] },
  { id: 'hunter', label: 'Hunter-nin (tracker)', rarity: 'uncommon', mods: 'sens+8 per+8 spd+4 med+4', desc: 'Hunts and silences missing-nin.', strengths: ['Tracking', 'Body disposal knowledge'], weaknesses: ['Narrow focus'], focus: ['sens', 'shuri'] },
  { id: 'summoner', label: 'Summoner', rarity: 'rare', mods: 'summ+16 res+4 tac+4', desc: 'Commands creatures from a contract realm.', strengths: ['Fights with many bodies'], weaknesses: ['Summoning costs chakra and time'], focus: ['summ'] },
];

export const TAIJUTSU_STYLES: { id: string; label: string; rarity: Rarity; source: Source; mods: string; desc: string; req?: string }[] = [
  { id: 'academy', label: 'Academy basic style', rarity: 'common', source: 'manga', mods: 'tai+2', desc: 'Standard forms taught to every student.' },
  { id: 'strong', label: 'Strong Fist (Gōken)', rarity: 'common', source: 'manga', mods: 'tai+8 str+4', desc: 'Hard-hitting style that breaks bones and armour.' },
  { id: 'gentle', label: 'Gentle Fist (Jūken)', rarity: 'rare', source: 'manga', mods: 'tai+10 prec+8 ctl+4', desc: 'Strikes the tenketsu directly. Without the Byakugan it is nearly impossible to use.', req: 'byakugan' },
  { id: 'drunken', label: 'Drunken Fist (Suiken)', rarity: 'rare', source: 'manga', mods: 'tai+10 refl+8 flex+6 emo-6', desc: 'Unpredictable swaying attacks.' },
  { id: 'gates', label: 'Eight Inner Gates practitioner', rarity: 'epic', source: 'manga', mods: 'tai+12 spd+10 str+10 forb+6 vit-4', desc: 'Opens the gates for overwhelming speed and power, damaging the body.' },
  { id: 'interceptor', label: 'Interceptor Fist (Uchiha)', rarity: 'rare', source: 'anime', mods: 'tai+8 refl+8 biq+4', desc: 'A counter-style that predicts attacks (anime).' },
  { id: 'lightning_armor', label: 'Lightning-armour brawling', rarity: 'epic', source: 'manga', mods: 'tai+10 spd+10 lightning+6', desc: 'The Raikage’s style: lightning accelerating every nerve.' },
  { id: 'strength', label: 'Chakra-enhanced super strength', rarity: 'epic', source: 'manga', mods: 'str+14 tai+6 ctl+6', desc: 'Tsunade’s style: chakra released at the moment of impact.' },
  { id: 'expansion', label: 'Akimichi expansion combat', rarity: 'uncommon', source: 'manga', mods: 'str+8 dur+6', desc: 'Giant limbs and rolling human bullets.', req: 'akimichi' },
  { id: 'fang', label: 'Inuzuka fang style', rarity: 'uncommon', source: 'manga', mods: 'tai+8 spd+6', desc: 'Four-legged feral fighting beside a ninken.', req: 'inuzuka' },
  { id: 'bone_dance', label: 'Kaguya bone dances', rarity: 'epic', source: 'manga', mods: 'tai+10 dur+6', desc: 'Dances of the Camellia, Willow, Larch and Clematis.', req: 'bone' },
  { id: 'nintai', label: 'Nintaijutsu fusion', rarity: 'rare', source: 'mixed', mods: 'tai+6 nin+6', desc: 'Mixes elemental chakra into every strike.' },
  { id: 'heron', label: 'Heron-dance counter style (original)', rarity: 'uncommon', source: 'original', mods: 'tai+6 flex+8 refl+4', desc: 'Original. Redirects force with balance.' },
  { id: 'sumo', label: 'Grappling and throws (original)', rarity: 'uncommon', source: 'original', mods: 'tai+6 str+6', desc: 'Original. Locks, throws and pins.' },
  { id: 'silent', label: 'Silent Killing close quarters', rarity: 'rare', source: 'manga', mods: 'tai+4 ken+6 per+6', desc: 'Kirigakure assassination in the mist.' },
  { id: 'kumo_sword', label: 'Kumo sword-dance', rarity: 'uncommon', source: 'mixed', mods: 'tai+4 ken+8', desc: 'Swords woven into acrobatics.' },
];

export interface Weapon {
  id: string;
  label: string;
  rarity: Rarity;
  source: Source;
  mods: string;
  desc: string;
  history: string;
  effects: string[];
  pros: string[];
  cons: string[];
  pow: number;
  w: number;
  fixed?: boolean; // legendary named weapon: no quality roll
  eras?: EraId[];
  villages?: Record<string, number>;
}

const W = (id: string, label: string, rarity: Rarity, source: Source, mods: string, desc: string, history: string, effects: string[], pros: string[], cons: string[], pow: number, w: number, extra: Partial<Weapon> = {}): Weapon => ({ id, label, rarity, source, mods, desc, history, effects, pros, cons, pow, w, ...extra });

const MODERN: EraId[] = ['founding', 'part1', 'shippuden', 'boruto'];

export const WEAPONS: Weapon[] = [
  W('none', 'No specialised weapon', 'common', 'mixed', 'tai+2', 'Relies on fists and techniques.', 'Never felt the need for a blade.', [], ['Never disarmed'], ['Limited reach'], 0, 40),
  W('kunai', 'Kunai', 'common', 'manga', 'buki+4 shuri+3', 'The universal shinobi tool.', 'Standard issue since the Academy.', ['Throw, stab, anchor wire'], ['Versatile', 'Cheap'], ['Short reach'], 1, 60),
  W('shuriken', 'Shuriken', 'common', 'manga', 'shuri+6', 'Throwing stars.', 'A pouch refilled before every mission.', ['Curved throws'], ['Rapid volleys'], ['Low damage alone'], 1, 45),
  W('senbon', 'Senbon needles', 'common', 'manga', 'shuri+5 prec+4 med+2', 'Thin needles for precise strikes.', 'Medical tools turned weapons.', ['Pressure-point strikes', 'False death'], ['Silent and precise'], ['Little damage to armour'], 2, 20),
  W('katana', 'Katana', 'common', 'manga', 'ken+8', 'A single-edged sword.', 'Forged for them, or inherited.', ['Chakra flow through the blade'], ['Reach and lethality'], ['Needs constant practice'], 3, 30),
  W('tanto', 'Tantō', 'common', 'manga', 'ken+5 spd+2', 'A short blade favoured by ANBU.', 'ANBU-standard blade.', ['Quick draws'], ['Fast', 'Concealable'], ['Short reach'], 2, 22),
  W('twin', 'Twin blades', 'uncommon', 'mixed', 'ken+6 refl+4', 'A matched pair of short swords.', 'A gift from a mentor.', ['Dual flurries'], ['Relentless offence'], ['Hard to master'], 3, 14),
  W('scythe', 'Scythe', 'uncommon', 'manga', 'buki+8 str+2', 'A long-reaching reaping blade.', 'Taken from a fallen foe.', ['Sweeping arcs', 'Chain-thrown'], ['Huge reach'], ['Slow recovery'], 3, 8),
  W('staff', 'Bō staff', 'common', 'manga', 'buki+6 tai+2', 'A sturdy fighting staff.', 'Carved from temple wood.', ['Vaulting, sweeps'], ['Reach and defence'], ['Blunt'], 2, 14),
  W('wire', 'Ninja wire', 'common', 'manga', 'buki+4 tac+4', 'Steel wire for traps and binding.', 'Always a coil in the pouch.', ['Traps, binding, fire conduits'], ['Tactical versatility'], ['Needs preparation'], 2, 16),
  W('tags', 'Explosive tags', 'common', 'manga', 'buki+4 out+2', 'Paper tags that detonate on command.', 'Bought in bulk.', ['Traps, kunai bombs'], ['Area damage'], ['Expensive'], 2, 18),
  W('kusarigama', 'Kusarigama', 'uncommon', 'manga', 'buki+8 tac+2', 'A sickle on a weighted chain.', 'A family weapon.', ['Entangle and slash'], ['Range and control'], ['Easily tangled'], 3, 8),
  W('nunchaku', 'Nunchaku', 'uncommon', 'manga', 'buki+6 spd+2', 'Linked fighting sticks.', 'Practised daily.', ['Whirling strikes'], ['Fast'], ['Short reach'], 2, 8),
  W('fuma', 'Fūma shuriken', 'uncommon', 'manga', 'shuri+8 str+2', 'A giant folding windmill shuriken.', 'Hidden in a scroll.', ['Shadow shuriken tricks'], ['Huge damage'], ['Telegraphed'], 3, 10),
  W('war_fan', 'Giant war fan', 'rare', 'manga', 'wind+8 buki+4', 'A huge iron fan for Wind Release.', 'A Suna tradition.', ['Amplifies Wind Release'], ['Area wind attacks'], ['Heavy'], 4, 4, { villages: { suna: 8 } }),
  W('chakra_blades', 'Chakra blades (trench knives)', 'rare', 'manga', 'ken+6 wind+4', 'Knives that conduct the user’s chakra nature.', 'Like Asuma’s trench knives.', ['Nature-infused cuts'], ['Extend reach with chakra'], ['Chakra cost'], 4, 5),
  W('puppet_blades', 'Battle puppet', 'rare', 'manga', 'buki+8 ctl+6', 'A hidden-weapon puppet controlled by chakra threads.', 'Built in the Puppet Brigade workshop.', ['Hidden poison blades', 'Shield'], ['Fights from range'], ['Thread severing'], 5, 3, { villages: { suna: 10 } }),
  W('gunbai', 'Uchiha war fan (gunbai)', 'epic', 'manga', 'buki+8 dur+4', 'A war fan that redirects attacks.', 'An Uchiha clan heirloom.', ['Uchiha Return: reflect attacks'], ['Defence and counter'], ['Heavy'], 6, 0.6),
  W('white_sabre', 'White Light Chakra Sabre', 'epic', 'manga', 'ken+10 lightning+4', 'A tantō that glows with chakra.', 'The White Fang’s blade.', ['Chakra-flow blade'], ['Cuts through techniques'], ['Fragile'], 7, 0.3, { fixed: true }),
  W('ftg_kunai', 'Flying Thunder God kunai', 'epic', 'manga', 'st+8 shuri+4', 'Three-pronged kunai marked with a space–time formula.', 'Modelled on the Fourth Hokage’s kunai.', ['Teleportation markers (needs the technique)'], ['Instant repositioning'], ['Useless without the technique'], 7, 0.4, { eras: MODERN }),
  W('hidan_scythe', 'Triple-bladed scythe', 'epic', 'manga', 'buki+8 str+4', 'A red three-bladed scythe on a retractable cable.', 'Modelled on a Jashinist’s weapon.', ['Blood collection', 'Cable throw'], ['Long reach'], ['Bulky'], 5, 0.5),
  W('kusanagi', 'Sword of Kusanagi', 'legendary', 'manga', 'ken+12 spd+4', 'A blade said to cut through anything.', 'Orochimaru’s and Sasuke’s sword.', ['Extends and cuts steel', 'Lightning-flow compatible'], ['Supreme sharpness'], ['Legendary owners want it back'], 10, 0.12, { fixed: true, eras: MODERN }),
  W('samehada', 'Samehada', 'legendary', 'manga', 'ken+10 res+8 str+4', 'One of the Seven Swords: a sentient blade that shaves and eats chakra.', 'Passed from Fuguki to Kisame to Killer B.', ['Absorbs chakra', 'Fuses with its wielder'], ['Restores chakra'], ['Chooses its owner'], 12, 0.12, { fixed: true, villages: { kiri: 6 } }),
  W('kubikiribocho', 'Kubikiribōchō (Executioner’s Blade)', 'legendary', 'manga', 'ken+10 str+6', 'One of the Seven Swords: regenerates using its victims’ blood.', 'Zabuza’s blade, later Suigetsu’s.', ['Self-repairing'], ['Never breaks'], ['Very heavy'], 10, 0.12, { fixed: true, villages: { kiri: 6 } }),
  W('kiba', 'Kiba (twin Fangs)', 'legendary', 'manga', 'ken+8 lightning+8', 'One of the Seven Swords: twin blades that channel lightning.', 'Wielded by Raiga and Ameyuri.', ['Lightning blades'], ['Sharpest of the Seven'], ['Lightning backlash'], 10, 0.1, { fixed: true, villages: { kiri: 6 } }),
  W('hiramekarei', 'Hiramekarei', 'legendary', 'manga', 'ken+8 res+4 out+4', 'One of the Seven Swords: stores and shapes chakra.', 'Chōjūrō’s twin-hilted sword.', ['Chakra constructs'], ['Shape-shifting blade'], ['Chakra drain'], 10, 0.1, { fixed: true, villages: { kiri: 6 } }),
  W('shibuki', 'Shibuki', 'legendary', 'manga', 'ken+6 out+8', 'One of the Seven Swords: an explosive blade lined with tags.', 'Jinpachi Munashi’s blade.', ['Detonating scroll'], ['Explosive damage'], ['Self-damage risk'], 9, 0.08, { fixed: true, villages: { kiri: 6 } }),
  W('nuibari', 'Nuibari', 'legendary', 'manga', 'ken+8 prec+6', 'One of the Seven Swords: a needle-sword that sews enemies together.', 'Kushimaru Kuriarare’s blade.', ['Threaded stitching'], ['Multi-target'], ['Thin blade'], 9, 0.08, { fixed: true, villages: { kiri: 6 } }),
  W('kabutowari', 'Kabutowari', 'legendary', 'manga', 'str+8 ken+4', 'One of the Seven Swords: an axe and hammer that break any defence.', 'Jinin Akebino’s blade.', ['Defence-breaking'], ['Smashes barriers'], ['Clumsy'], 9, 0.08, { fixed: true, villages: { kiri: 6 } }),
  W('raijin', 'Sword of the Thunder God', 'legendary', 'anime', 'ken+10 lightning+8', 'The Second Hokage’s lightning sword (anime).', 'Stolen from the Senju vaults.', ['Lightning blade of any length'], ['Extreme cutting'], ['Huge chakra cost'], 11, 0.08, { fixed: true }),
  W('bashosen', 'Bashōsen', 'mythical', 'manga', 'nin+10 fire+6 wind+4', 'Treasured Tool of the Sage of Six Paths: generates any nature from chakra.', 'Once held by the Gold and Silver Brothers.', ['Five-nature generation'], ['Immense power'], ['Consumes chakra rapidly'], 16, 0.03, { fixed: true }),
  W('benihisago', 'Benihisago', 'mythical', 'manga', 'fuin+10 nin+6', 'Treasured Tool: seals whoever answers when their name is called.', 'A Sage of Six Paths gourd.', ['Word-binding seal'], ['Instant sealing'], ['Requires conversation'], 15, 0.03, { fixed: true }),
  W('kokinjo', 'Kōkinjō', 'mythical', 'manga', 'fuin+10 gen+4', 'Treasured Tool: a rope that extracts a target’s spirit.', 'A Sage of Six Paths rope.', ['Spirit-binding'], ['Captures souls'], ['Needs contact'], 15, 0.03, { fixed: true }),
  W('shichiseiken', 'Shichiseiken', 'mythical', 'manga', 'ken+10 fuin+6', 'Treasured Tool: a sword that severs spirits bound by word.', 'A Sage of Six Paths blade.', ['Word-cutting'], ['Ignores distance'], ['Chakra-hungry'], 15, 0.03, { fixed: true }),
  W('kote', 'Scientific Ninja Tool gauntlet', 'rare', 'boruto', 'nin+8 aiq+4', 'A Boruto-era gauntlet that fires stored jutsu from scrolls.', 'Developed by Konoha’s Science Ninja Tool team.', ['Stored-jutsu cartridges'], ['Instant techniques'], ['Limited cartridges'], 5, 6, { eras: ['boruto'] }),
  W('custom_chain', 'Custom chain-whip (original)', 'uncommon', 'original', 'buki+6 flex+2', 'Original. A segmented blade-chain of their own design.', 'Forged to their own specification.', ['Extending lashes'], ['Unpredictable'], ['Complex maintenance'], 3, 5),
  W('custom_hooks', 'Custom hook swords (original)', 'rare', 'original', 'ken+6 buki+4', 'Original. Twin hooked swords that link together.', 'Designed after a bad fight.', ['Linking and disarming'], ['Disarms foes'], ['Awkward to carry'], 4, 3),
  W('yomigaeri', 'Yomigaeri no Tachi (original legendary)', 'legendary', 'original', 'ken+10 vit+6', 'Original. A blade said to heal its wielder as it cuts.', 'Found in the ruins of a forgotten clan.', ['Life-drain cuts'], ['Sustain'], ['Cursed: craves blood'], 11, 0.08, { fixed: true }),
];

export const WEAPON_QUALITY: { id: string; label: string; rarity: Rarity; mods: string; mult: number; desc: string }[] = [
  { id: 'rusty', label: 'Rusty and battered', rarity: 'uncommon', mods: 'buki-2', mult: 0.6, desc: 'Has seen better decades.' },
  { id: 'standard', label: 'Standard issue', rarity: 'common', mods: '', mult: 1, desc: 'Reliable village-issue gear.' },
  { id: 'fine', label: 'Finely crafted', rarity: 'uncommon', mods: 'buki+2', mult: 1.2, desc: 'Balanced and sharp.' },
  { id: 'master', label: 'Masterwork', rarity: 'rare', mods: 'buki+4 ken+2', mult: 1.5, desc: 'A master smith’s work.' },
  { id: 'chakra', label: 'Chakra-forged metal', rarity: 'epic', mods: 'buki+5 nin+3', mult: 1.9, desc: 'Conducts chakra like a nerve.' },
  { id: 'heirloom', label: 'Clan heirloom', rarity: 'epic', mods: 'buki+4 will+4', mult: 1.8, desc: 'Carried by generations of the family.' },
  { id: 'cursed', label: 'Cursed blade', rarity: 'legendary', mods: 'buki+6 out+4 emo-6', mult: 2.2, desc: 'Powerful, and whispering.' },
];

export const GEAR: { id: string; label: string; rarity: Rarity; mods: string; desc: string; eras?: EraId[] }[] = [
  { id: 'tags', label: 'Explosive tag bundle', rarity: 'common', mods: 'buki+2 out+2', desc: 'A thick bundle of paper bombs.' },
  { id: 'wire', label: 'Ninja wire and pulleys', rarity: 'common', mods: 'tac+3', desc: 'For traps and binding.' },
  { id: 'smoke', label: 'Smoke and flash bombs', rarity: 'common', mods: 'tac+2 spd+1', desc: 'For escapes and ambushes.' },
  { id: 'pills', label: 'Soldier pills', rarity: 'common', mods: 'stam+3 res+2', desc: 'Restore chakra and stamina in a pinch.' },
  { id: 'storage', label: 'Storage scrolls', rarity: 'uncommon', mods: 'buki+4', desc: 'Sealed arsenals ready to summon.' },
  { id: 'medkit', label: 'Medical pouch and antidotes', rarity: 'common', mods: 'med+3 vit+2', desc: 'Bandages, salves and antidotes.' },
  { id: 'senbon_kit', label: 'Senbon and poison kit', rarity: 'uncommon', mods: 'shuri+3 med+2', desc: 'Needles and paralytics.' },
  { id: 'puppet', label: 'Spare battle puppet', rarity: 'rare', mods: 'buki+5 ctl+3', desc: 'A backup puppet sealed in a scroll.' },
  { id: 'summoning_scroll', label: 'Summoning contract scroll', rarity: 'rare', mods: 'summ+5', desc: 'The contract they signed in blood.' },
  { id: 'chakra_paper', label: 'Chakra nature paper', rarity: 'common', mods: 'learn+2', desc: 'For testing chakra natures.' },
  { id: 'hero_water', label: 'Flask of Hero’s Water', rarity: 'legendary', mods: 'res+6 out+6 vit-4', desc: 'Takigakure’s secret: power at the cost of lifespan.' },
  { id: 'chakra_metal', label: 'Chakra-metal knuckles', rarity: 'rare', mods: 'tai+4 nin+2', desc: 'Conduct the user’s nature into punches.' },
  { id: 'sealing_kit', label: 'Sealing brush and ink kit', rarity: 'uncommon', mods: 'fuin+4', desc: 'For writing seals on the fly.' },
  { id: 'sci_scrolls', label: 'Scientific Ninja Tool cartridges', rarity: 'rare', mods: 'nin+4', desc: 'Pre-stored jutsu cartridges.', eras: ['boruto'] },
  { id: 'radio', label: 'Radio headset', rarity: 'common', mods: 'team+3', desc: 'Squad communications.', eras: ['part1', 'shippuden', 'boruto'] },
  { id: 'mask', label: 'ANBU-style mask', rarity: 'uncommon', mods: 'emo+2 gres+2', desc: 'An animal mask hiding their identity.' },
  { id: 'gourd', label: 'Chakra-infused sand gourd', rarity: 'epic', mods: 'dur+5 nin+3', desc: 'A gourd of chakra-soaked sand.' },
  { id: 'nothing', label: 'Travels light', rarity: 'common', mods: 'spd+2', desc: 'Only the basics.' },
];
