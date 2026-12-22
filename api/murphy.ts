// Serves POST /api/murphy on Vercel. Locally, server/murphyPlugin.ts does the same job.
import { askMurphy, cleanFacts } from '../server/murphy.js';

const MAX_BODY = 2000; // characters
const MAX_PER_MINUTE = 30; // for each running copy of this function
let recent: number[] = [];

export async function POST(request: Request): Promise<Response> {
  const fail = (status: number) => new Response(null, { status });
  // Other websites can't send this type without permission, which keeps them off the key.
  if (!request.headers.get('content-type')?.startsWith('application/json')) return fail(415);
  const apiKey = process.env.GEMINI_API_KEY;
  if (!apiKey) return fail(204); // no key: the game uses its own rules

  const now = Date.now();
  recent = recent.filter((t) => now - t < 60_000);
  if (recent.length >= MAX_PER_MINUTE) return fail(429);
  recent.push(now);

  let facts: ReturnType<typeof cleanFacts> = null;
  try {
    const text = await request.text();
    if (text.length <= MAX_BODY) facts = cleanFacts(JSON.parse(text));
  } catch {
    // handled below
  }
  if (!facts) return fail(400);

  try {
    return Response.json(await askMurphy(facts, apiKey));
  } catch (error) {
    console.warn(`[murphy] ${error instanceof Error ? error.message : 'failed'}; using the rules instead`);
    return fail(502);
  }
}
