export interface TauntFacts {
  hunger: number;
  energy: number;
  winded: boolean;
  sleeping: boolean;
  dinnerDone: boolean;
  dishes: 'none' | 'dirty' | 'in_sink' | 'clean';
  laundry: 'empty' | 'loaded' | 'soaped' | 'running' | 'done';
  laundryDone: boolean;
  work: number;
  secondsLeft: number;
}

export type TauntKind =
  | 'hungry'
  | 'tired'
  | 'winded'
  | 'sleeping'
  | 'dirty_dishes'
  | 'laundry_waiting'
  | 'laundry_ignored'
  | 'chores_done'
  | 'procrastinating';

const LINES: Record<TauntKind, readonly [string, string, string]> = {
  hungry: [
    'Your stomach is louder than your typing.',
    'Running on fumes and optimism. Bold choice.',
    'The fridge is right there, if you can remember how legs work.',
  ],
  tired: [
    'Blinking slowly does not count as proofreading.',
    'Your eyelids are losing a fight with gravity.',
    'Typing with your forehead is rarely a winning strategy.',
  ],
  winded: [
    'A short sprint across one apartment, and you are already done.',
    'Catch your breath. The deadline is not going anywhere.',
    'Cardio at midnight. Impressive, in a worrying way.',
  ],
  sleeping: [
    'A quick nap with a deadline ticking. Brave.',
    'Sweet dreams. The portal will still close on time.',
    'Sleeping on the job, and the job is your own grade.',
  ],
  dirty_dishes: [
    'Leaving dirty dishes out. Future you will love that.',
    'Those dishes are not going to wash themselves. I checked.',
    'A fine sculpture of dirty plates. Very modern.',
  ],
  laundry_waiting: [
    'The washer finished. Wet clothes love sitting in the dark.',
    'Your laundry is done and quietly getting wrinkled.',
    'The washing machine did its part. Your turn.',
  ],
  laundry_ignored: [
    'Ignoring the laundry again. Clean shirts are overrated anyway.',
    'The washing machine has been empty all night. Lonely thing.',
    'Bold of you to assume you have clean clothes for tomorrow.',
  ],
  chores_done: [
    'Dinner, dishes, and laundry all done. Look at you, an adult.',
    'Every chore finished. I am almost impressed. Almost.',
    'Spotless apartment. Shame about the clock.',
  ],
  procrastinating: [
    'Still barely started. Are you waiting for divine inspiration?',
    'The clock is moving faster than your word count.',
    'At this pace, the blank page might submit itself.',
  ],
};

const RULES: readonly { kind: TauntKind; matches: (f: TauntFacts) => boolean }[] = [
  { kind: 'sleeping', matches: (f) => f.sleeping },
  { kind: 'winded', matches: (f) => f.winded },
  { kind: 'chores_done', matches: (f) => f.dinnerDone && f.dishes === 'clean' && f.laundryDone },
  { kind: 'laundry_waiting', matches: (f) => f.laundry === 'done' && !f.laundryDone },
  { kind: 'hungry', matches: (f) => f.hunger < 25 },
  { kind: 'tired', matches: (f) => f.energy < 25 && !f.sleeping },
  { kind: 'procrastinating', matches: (f) => f.work < 20 && f.secondsLeft < 160 },
  { kind: 'dirty_dishes', matches: (f) => f.dishes === 'dirty' },
  { kind: 'laundry_ignored', matches: (f) => f.laundry === 'empty' && !f.laundryDone && f.secondsLeft < 120 },
];

export function tauntFor(
  facts: TauntFacts,
  used: ReadonlySet<TauntKind>,
): { kind: TauntKind; line: string } | null {
  for (const rule of RULES) {
    if (!used.has(rule.kind) && rule.matches(facts)) {
      const options = LINES[rule.kind];
      const line = options[Math.floor(Math.random() * options.length)];
      return { kind: rule.kind, line };
    }
  }
  return null;
}
