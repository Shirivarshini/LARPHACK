// Serves POST /api/murphy from the Vite dev and preview servers.
import type { IncomingMessage, ServerResponse } from 'node:http';
import type { Plugin } from 'vite';
import { askMurphy, cleanFacts } from './murphy.ts';

const MAX_BODY = 2000; // characters
const MAX_PER_MINUTE = 30; // a night needs about 6

async function readBody(req: IncomingMessage): Promise<unknown> {
  let text = '';
  for await (const chunk of req) {
    text += chunk;
    if (text.length > MAX_BODY) throw new Error('Body too large');
  }
  return JSON.parse(text);
}

export function murphyPlugin(apiKey: string | undefined): Plugin {
  let recent: number[] = [];

  async function handle(req: IncomingMessage, res: ServerResponse) {
    const send = (status: number, body?: object) => {
      res.statusCode = status;
      if (body) res.setHeader('Content-Type', 'application/json');
      res.end(body && JSON.stringify(body));
    };
    if (req.method !== 'POST') return send(405);
    // Other websites can't send this type without permission, which keeps them off the key.
    if (!req.headers['content-type']?.startsWith('application/json')) return send(415);
    if (!apiKey) return send(204); // no key: the game uses its own rules

    const now = Date.now();
    recent = recent.filter((t) => now - t < 60_000);
    if (recent.length >= MAX_PER_MINUTE) return send(429);
    recent.push(now);

    let facts: ReturnType<typeof cleanFacts> = null;
    try {
      facts = cleanFacts(await readBody(req));
    } catch {
      // handled below
    }
    if (!facts) return send(400);

    try {
      send(200, await askMurphy(facts, apiKey));
    } catch (error) {
      console.warn(`[murphy] ${error instanceof Error ? error.message : 'failed'}; using the rules instead`);
      send(502);
    }
  }

  const attach = (server: { middlewares: { use(path: string, fn: typeof handle): unknown } }) => {
    server.middlewares.use('/api/murphy', handle);
    if (!apiKey) console.info('[murphy] No GEMINI_API_KEY in .env, so Murphy runs on rules.');
  };
  return { name: 'murphy-proxy', configureServer: attach, configurePreviewServer: attach };
}
