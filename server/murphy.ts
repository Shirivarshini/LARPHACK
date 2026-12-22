// Asks Gemini to play Murphy. Runs on the server only, so the API key never reaches the browser.

const ENDPOINT = 'https://generativelanguage.googleapis.com/v1beta/interactions';
const MODEL = 'gemini-3.5-flash-lite';
const TIMEOUT_MS = 5000; // the game gives up at 5500
const SECOND_TRY_MS = 2000; // the free tier is sometimes slow, so ask again rather than wait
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
};

const isDisaster = (v: unknown): v is Disaster => DISASTERS.includes(v as Disaster);

/** Keeps only the known fields, so the endpoint can't be used to send Gemini anything else. */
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

/** Pulls the model's text out of an Interactions API response. */
function outputText(body: unknown): string {
  const steps = (body as { steps?: { type?: string; content?: { type?: string; text?: string }[] }[] }).steps ?? [];
  return steps
    .filter((step) => step.type === 'model_output')
    .flatMap((step) => step.content ?? [])
    .map((part) => (part.type === 'text' ? (part.text ?? '') : ''))
    .join('');
}

/** Throws if Gemini is slow, unreachable, or answers with anything unusable. */
export async function askMurphy(facts: Record<string, unknown>, apiKey: string): Promise<MurphyReply> {
  const mood = MOODS[Math.floor(Math.random() * MOODS.length)];
  const input = JSON.stringify({ ...facts, mood });
  const done = new AbortController();
  const signal = AbortSignal.any([done.signal, AbortSignal.timeout(TIMEOUT_MS)]);
  const secondTry = async () => {
    await new Promise((resolve) => setTimeout(resolve, SECOND_TRY_MS));
    signal.throwIfAborted();
    return requestTaunt(input, apiKey, signal);
  };
  try {
    return await Promise.any([requestTaunt(input, apiKey, signal), secondTry()]);
  } catch (error) {
    throw error instanceof AggregateError ? error.errors[0] : error;
  } finally {
    done.abort(); // stops whichever try is still running
  }
}

async function requestTaunt(input: string, apiKey: string, signal: AbortSignal): Promise<MurphyReply> {
  const response = await fetch(ENDPOINT, {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
      'x-goog-api-key': apiKey,
      'Api-Revision': '2026-05-20',
    },
    body: JSON.stringify({
      model: MODEL,
      system_instruction: INSTRUCTIONS,
      input,
      response_format: { type: 'text', mime_type: 'application/json', schema: SCHEMA },
      generation_config: { thinking_level: 'minimal', max_output_tokens: 200 },
      store: false,
    }),
    signal,
  });
  if (!response.ok) throw new Error(`Gemini answered ${response.status}`);

  const reply = JSON.parse(outputText(await response.json())) as Partial<MurphyReply>;
  const line = typeof reply.line === 'string' ? reply.line.replace(/\s+/g, ' ').trim() : '';
  if (!isDisaster(reply.disaster) || !line || line.length > MAX_LINE) throw new Error('Gemini sent an unusable reply');
  return { disaster: reply.disaster, line };
}
