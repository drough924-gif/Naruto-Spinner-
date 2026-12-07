import type { Rarity, Source } from '../engine/types';

export interface Trait {
  id: string;
  label: string;
  rarity: Rarity;
  mods: string;
  desc: string;
  pos: string;
  neg: string;
  req: string; // human-readable compatibility requirement
  pow?: number;
  source?: Source;
  tags?: string[];
}

const T = (id: string, label: string, rarity: Rarity, mods: string, desc: string, pos: string, neg: string, req = 'None', pow = 0, tags: string[] = []): Trait => ({ id, label, rarity, mods, desc, pos, neg, req, pow, tags });

export const TRAITS: Trait[] = [
  T('none', 'No special trait', 'common', '', 'Nothing beyond the ordinary, for now.', '—', '—'),
  T('genius', 'Genius', 'rare', 'int+12 aiq+10 learn+8 strat+4 team-3', 'Exceptional intellect.', 'Learns techniques far faster than peers.', 'Isolation: struggles to relate to slower minds.', 'None', 2),
  T('prodigy', 'Natural prodigy', 'epic', 'talent+14 learn+10 nin+4 tai+4 gen+4 pat-4', 'Gifted in everything.', 'Masters basics instantly.', 'Never learned to struggle.', 'None', 3),
  T('reserves', 'Exceptional chakra reserves', 'rare', 'res+14 stam+6 ctl-4', 'Far more chakra than normal.', 'Can sustain many techniques.', 'Harder to control precisely.', 'None', 3, ['chakra']),
  T('control', 'Perfect chakra control', 'rare', 'ctl+14 prec+8 eff+8', 'Moulds exactly the chakra needed.', 'Medical and genjutsu aptitude.', 'Often paired with smaller reserves.', 'None', 2, ['control']),
  T('regen', 'Extraordinary regeneration', 'epic', 'vit+12 regen+10 dur+4', 'Wounds close with unnatural speed.', 'Shrugs off injuries.', 'Huge appetite; regeneration burns chakra.', 'Easier for Uzumaki, Senju or Jūgo’s clan', 4),
  T('senses', 'Enhanced senses', 'uncommon', 'per+10 sens+6', 'Sharper sight, hearing and smell.', 'Hard to ambush.', 'Overwhelmed by noise and strong smells.', 'None', 1),
  T('pain', 'High pain tolerance', 'uncommon', 'will+8 endu+8 dur+4', 'Fights through injuries that drop others.', 'Keeps fighting while wounded.', 'Ignores dangerous injuries.', 'None', 1),
  T('memory', 'Exceptional memory', 'uncommon', 'aiq+10 int+4 learn+4', 'Never forgets anything seen.', 'Memorises seals and terrain.', 'Haunted by every detail.', 'None', 1),
  T('tactics', 'Natural tactical talent', 'uncommon', 'tac+12 biq+6 lead+4', 'Reads a battlefield instantly.', 'Superb planner.', 'Overthinks simple fights.', 'None', 1),
  T('lifeforce', 'Strong life force', 'uncommon', 'vit+10 will+4', 'Clings to life.', 'Survives lethal wounds.', '—', 'None', 1),
  T('durable', 'Enhanced durability', 'uncommon', 'dur+12 endu+4 spd-2', 'Tough as stone.', 'Takes heavy hits.', 'Slightly slower.', 'None', 1),
  T('speed', 'Exceptional speed', 'rare', 'spd+14 refl+6 rea+4 dur-2', 'Moves faster than the eye follows.', 'Strikes first.', 'Light frame.', 'None', 3),
  T('sage_potential', 'Natural Sage Mode potential', 'epic', 'sage+14 vit+4 sens+4', 'Natural energy flows easily into their body.', 'Sage training is far easier.', 'Too much natural energy risks turning to stone.', 'Easier with toad, snake or slug contracts', 3, ['sage']),
  T('curse_compat', 'Curse Mark compatibility', 'rare', 'sage+6 res+4 mres-4', 'The body accepts Jūgo-derived enzymes.', 'Survives a Curse Mark.', 'Easier prey for Orochimaru.', 'Part I or Shippūden; Orochimaru nearby', 2),
  T('adaptable', 'Exceptional adaptability', 'uncommon', 'adapt+12 learn+4 biq+4', 'Adjusts to any situation.', 'Copes with surprises.', '—', 'None', 1),
  T('bloodline_quirk', 'Unique bloodline trait', 'epic', 'pot+8 res+4', 'Something unique in the blood.', 'Hidden potential.', 'Unpredictable.', 'Clan members', 3),
  T('hard_work', 'Indomitable work ethic', 'uncommon', 'train+12 will+8 stam+6', 'Trains until collapsing.', 'Huge long-term growth.', 'Overtraining injuries.', 'None', 1),
  T('sensor', 'Born sensor', 'rare', 'sens+14 per+6', 'Feels chakra like warmth on the skin.', 'Tracks anyone.', 'Overwhelmed in crowds.', 'None', 2),
  T('ambidextrous', 'Ambidextrous', 'uncommon', 'buki+6 shuri+6 tai+2', 'Equally skilled with both hands.', 'Twin weapons, twin seals.', '—', 'None', 1),
  T('silent', 'Silent step', 'uncommon', 'spd+4 per+4 tac+4', 'Moves without a sound.', 'Perfect for infiltration.', '—', 'None', 1),
  T('leader', 'Born leader', 'uncommon', 'lead+12 team+6 conf+4', 'People follow them.', 'Inspires squads.', 'Bears every loss personally.', 'None', 1),
  T('luck', 'Uncanny luck', 'rare', 'adapt+6 biq+4 refl+4', 'Fate seems to favour them.', 'Survives against the odds.', 'Gamblers mistake it for skill.', 'None', 2),
  T('iron_stomach', 'Poison resistance', 'uncommon', 'vit+6 endu+4', 'Most toxins barely affect them.', 'Immune to common poisons.', '—', 'None', 1),
  T('elemental', 'Elemental affinity prodigy', 'rare', 'nin+8 fire+4 wind+4 lightning+4 earth+4 water+4', 'Takes to every nature easily.', 'Learns new natures quickly.', 'Spreads training thin.', 'None', 2),
  T('genjutsu_immune', 'Genjutsu-resistant mind', 'rare', 'gres+16 mres+8', 'Illusions slide off.', 'Hard to trap in genjutsu.', 'Poor at casting genjutsu.', 'None', 2),
  T('vessel', 'Natural jinchūriki vessel', 'epic', 'vit+8 res+6 will+6', 'Their body could hold a tailed beast.', 'Higher beast compatibility.', 'Villages may want to use them.', 'Easier for Uzumaki', 3, ['vessel']),
  T('gates', 'Gate-opening body', 'epic', 'tai+8 str+6 spd+6 forb+4', 'Can open the Inner Gates sooner than most.', 'Huge burst power.', 'Each gate damages the body.', 'Taijutsu users', 3),
  T('photographic_jutsu', 'Technique creator', 'epic', 'cre+12 nin+6 aiq+4', 'Invents original jutsu.', 'Unique techniques.', 'Untested techniques can backfire.', 'None', 3),
  T('war_hero', 'Battle-hardened', 'rare', 'biq+8 exp+8 will+4 emo-2', 'Survived too many battles to count.', 'Calm under fire.', 'Haunted by memories.', 'Older characters', 2),
  T('beast_whisperer', 'Beast whisperer', 'uncommon', 'summ+8 kind+4', 'Animals trust them.', 'Better summoning relationships.', '—', 'None', 1),
  T('six_paths_blessing', 'Blessing of the Six Paths', 'divine', 'res+14 sage+12 pot+12 will+8 yin+6 yang+6', 'Touched by the Sage of Six Paths’ chakra.', 'Godlike potential.', 'The world’s strongest beings take an interest.', 'Extremely rare', 10),
  T('chakra_sight', 'Chakra-sensitive skin', 'rare', 'sens+8 refl+6', 'Feels chakra moving through the air.', 'Detects attacks before seeing them.', 'Hypersensitive to pain.', 'None', 2),
  T('twin_soul', 'Second soul within (original)', 'unique', 'gen+8 mres+10 will+8 emo-6', 'Original: shares the body with a second consciousness.', 'Two minds in battle.', 'The other one does not always agree.', 'Extremely rare', 4),
];

export const FLAWS: Trait[] = [
  T('illness', 'Chronic illness', 'uncommon', 'vit-12 stam-8 endu-6', 'A disease that slowly worsens.', '—', 'Fights on borrowed time.', 'None'),
  T('no_ninjutsu', 'Chakra-moulding disorder', 'rare', 'nin-25 gen-18 tai+14 will+8 train+6', 'Like Rock Lee, cannot use ninjutsu or genjutsu.', 'Forces total commitment to taijutsu.', 'No ninjutsu or genjutsu at all.', 'None'),
  T('eyesight', 'Poor eyesight', 'common', 'per-8 shuri-4', 'Blurry vision without help.', '—', 'Struggles at range.', 'None'),
  T('temper', 'Short temper', 'common', 'emo-12 pat-10 aggr+6', 'Explodes at the slightest provocation.', '—', 'Easily baited.', 'None'),
  T('arrogance', 'Arrogance', 'common', 'conf+8 tac-6 adapt-6 team-6', 'Never takes opponents seriously.', '—', 'Underestimates everyone.', 'None'),
  T('hemophobia', 'Fear of blood', 'uncommon', 'emo-10 med-6 will-4', 'Freezes at the sight of blood.', '—', 'Paralysed at critical moments.', 'None'),
  T('trauma', 'War trauma', 'common', 'emo-10 mres-6 will+4', 'Nightmares of battles past.', '—', 'Flashbacks in battle.', 'None'),
  T('low_reserves', 'Small chakra reserves', 'common', 'res-12 stam-4 eff+4', 'Runs dry quickly.', 'Learns efficiency.', 'Long fights are deadly.', 'None'),
  T('bad_control', 'Poor chakra control', 'common', 'ctl-12 prec-8 eff-6', 'Wastes chakra on everything.', '—', 'Medical and genjutsu nearly impossible.', 'None'),
  T('frail', 'Frail body', 'uncommon', 'dur-10 str-8 vit-4', 'Bruises and breaks easily.', '—', 'Cannot take hits.', 'None'),
  T('reckless', 'Recklessness', 'common', 'tac-8 vit-2 aggr+4 conf+4', 'Charges in without a plan.', '—', 'Walks into traps.', 'None'),
  T('gullible', 'Gullible', 'common', 'gres-8 tac-4 kind+4', 'Believes almost anything.', '—', 'Easily deceived.', 'None'),
  T('insomnia', 'Insomnia', 'uncommon', 'stam-6 emo-6 regen-4', 'Barely sleeps.', '—', 'Constantly exhausted.', 'None'),
  T('clumsy', 'Clumsiness', 'common', 'refl-6 flex-4 humor+4', 'Trips over their own feet.', '—', 'Unreliable under pressure.', 'None'),
  T('weak_genjutsu', 'Weak genjutsu resistance', 'common', 'gres-12 mres-4', 'Easily caught in illusions.', '—', 'Genjutsu users destroy them.', 'None'),
  T('lazy', 'Laziness', 'common', 'disc-12 train-8 amb-6 pat+4', 'Everything is a drag.', '—', 'Slow growth.', 'None'),
  T('awkward', 'Socially awkward', 'common', 'team-8 lead-6', 'Says the wrong thing every time.', '—', 'Struggles with squads.', 'None'),
  T('overprotective', 'Overprotective', 'common', 'tac-4 team+4 emo-4', 'Will abandon the mission to save a friend.', 'Loyal to a fault.', 'Predictable.', 'None'),
  T('water_fear', 'Fear of water', 'uncommon', 'water-8 emo-4', 'Panics in deep water.', '—', 'Water battles are a nightmare.', 'None'),
  T('glutton', 'Gluttony', 'common', 'stam-2 spd-2 humor+4', 'Always hungry.', '—', 'Easily bribed with food.', 'None'),
  T('gambling', 'Gambling addiction', 'uncommon', 'disc-6 tac-2', 'Can never pass a dice table.', '—', 'Always in debt.', 'None'),
  T('pacifism', 'Refuses to kill', 'uncommon', 'aggr-12 kind+8', 'Will not take a life.', 'Earns enemies’ respect.', 'Enemies return.', 'None'),
  T('hunted', 'Hunted by a powerful enemy', 'uncommon', 'per+4 emo-6', 'Someone dangerous wants them dead.', 'Always alert.', 'Never safe.', 'None'),
  T('obsession', 'Obsessive tunnel vision', 'common', 'adapt-8 will+6', 'Fixated on a single goal.', 'Unstoppable focus.', 'Ignores everything else.', 'None'),
  T('stage_fright', 'Freezes under pressure', 'common', 'emo-8 conf-6', 'Nerves take over when it matters.', '—', 'Chokes in important fights.', 'None'),
  T('bad_luck', 'Terrible luck', 'uncommon', 'adapt-4 biq-2 humor+4', 'If it can go wrong, it does.', '—', 'Bets always lose.', 'None'),
  T('cursed_seal', 'Unstable curse seal side-effects', 'rare', 'vit-8 mres-8 emo-6', 'An old seal flares up painfully.', '—', 'Loses control under stress.', 'None'),
];
