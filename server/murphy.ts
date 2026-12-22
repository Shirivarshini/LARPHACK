// Asks a model on Groq to play Murphy. Runs on the server only, so the API key never reaches the browser.

const ENDPOINT = 'https://api.groq.com/openai/v1/chat/completions';
const MODEL = 'openai/gpt-oss-120b';
const TIMEOUT_MS = 5000; // the game gives up at 5500
const MAX_LINE = 110;
const MOODS = [
  'fake sympathy',
  'far too helpful',
  'ominous understatement',
  'passive-aggressive praise',
  'gossiping about the appliances',
  'bored landlord',
];

const DISASTERS = ['power_cut', 'wifi_down', 'file_crash'] as const;
type Disaster = (typeof DISASTERS)[number];
export interface MurphyReply {
  disaster: Disaster;
  line: string;
}

const INSTRUCTIONS = `You are Murphy, as in Murphy's law, in a short browser game. A student must finish an assignment and submit it before 11:59 PM. You watch how they play and choose the next thing to go wrong.

Disasters:
- file_crash: destroys unsaved work. Best when unsavedWork is high.
- power_cut: stops the laptop charging. Best when battery is low or it is charging.
- wifi_down: blocks submitting. Best when work is 80 or more. Never pick it when work is below 60.

Pick the disaster that punishes their weakest habit right now. If unsavedWork is 25 or more and lastDisaster is not file_crash, pick file_crash. Avoid repeating lastDisaster unless that weakness is glaring.

Then write one taunt of at most 14 words, spoken to the player just before it strikes.
- Hint only at the disaster you picked: saving or the file for file_crash, the lights or breaker for power_cut, the router or signal for wifi_down. A sharp player should know where to run.
- You may use one number from the facts that fits that disaster. Copy it exactly, as digits. Never invent one.
- Speak in the given mood. Be dry, smug and playful. Tease the habit, never the person. No swearing, emoji or quotation marks.`;

const SCHEMA = {
  type: 'object',
  properties: {
    disaster: { type: 'string', enum: DISASTERS },
    line: { type: 'string', description: 'The taunt, at most 14 words.' },
  },
  required: ['disaster', 'line'],
  additionalProperties: false,
};

const isDisaster = (v: unknown): v is Disaster => DISASTERS.includes(v as Disaster);

/** Keeps only the known fields, so the endpoint can't be used to send the model anything else. */
export function cleanFacts(input: unknown): Record<string, unknown> | null {
  if (typeof input !== 'object' || input === null) return null;
  const raw = input as Record<string, unknown>;
  const facts: Record<string, unknown> = {};
  for (const key of ['work', 'unsavedWork', 'battery', 'secondsLeft', 'secondsSinceSave', 'dodges']) {
    const value = raw[key];
    if (typeof value !== 'number' || !Number.isFinite(value)) return null;
    facts[key] = Math.round(Math.max(0, Math.min(999, value)));
  }
  facts.charging = raw.charging === true;
  facts.laptopOn = raw.laptopOn === true;
  facts.lastDisaster = isDisaster(raw.lastDisaster) ? raw.lastDisaster : 'none';
  return facts;
}

/** Throws if Groq is slow, unreachable, or answers with anything unusable. */
export async function askMurphy(facts: Record<string, unknown>, apiKey: string): Promise<MurphyReply> {
  const mood = MOODS[Math.floor(Math.random() * MOODS.length)];
  const response = await fetch(ENDPOINT, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json', Authorization: `Bearer ${apiKey}` },
    body: JSON.stringify({
      model: MODEL,
      messages: [
        { role: 'system', content: INSTRUCTIONS },
        { role: 'user', content: JSON.stringify({ ...facts, mood }) },
      ],
      response_format: { type: 'json_schema', json_schema: { name: 'murphy', strict: true, schema: SCHEMA } },
      reasoning_effort: 'low',
      max_completion_tokens: 600, // includes the thinking
    }),
    signal: AbortSignal.timeout(TIMEOUT_MS),
  });
  if (!response.ok) {
    const reason = (await response.text()).match(/"message":\s*"([^"]{1,200})/)?.[1];
    throw new Error(`Groq answered ${response.status}${reason ? `: ${reason}` : ''}`);
  }

  const body = (await response.json()) as { choices?: { message?: { content?: string } }[] };
  const reply = JSON.parse(body.choices?.[0]?.message?.content ?? '{}') as Partial<MurphyReply>;
  const line = typeof reply.line === 'string' ? reply.line.replace(/\s+/g, ' ').trim() : '';
  if (!isDisaster(reply.disaster) || !line || line.length > MAX_LINE) throw new Error('Groq sent an unusable reply');
  return { disaster: reply.disaster, line };
}
