// Asks the Murphy proxy for a suggestion. Any problem returns null, and the rules take over.
import type { DisasterId } from '../types/game';
import type { Habits, Suggestion } from './murphy';

const TIMEOUT_MS = 5500;
const DISASTERS: DisasterId[] = ['power_cut', 'wifi_down', 'file_crash'];

let available = true; // turned off when there is no proxy or no key, to avoid pointless calls

export async function askMurphyAi(h: Habits): Promise<Suggestion | null> {
  if (!available) return null;
  try {
    const response = await fetch('/api/murphy', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        work: h.work,
        unsavedWork: h.work - h.savedWork,
        battery: h.battery,
        charging: h.charging,
        laptopOn: h.laptopOn,
        secondsLeft: h.secondsLeft,
        secondsSinceSave: h.secondsSinceSave,
        dodges: h.dodges,
        lastDisaster: h.last,
      }),
      signal: AbortSignal.timeout(TIMEOUT_MS),
    });
    if ([204, 404, 405].includes(response.status)) available = false;
    if (response.status !== 200) return null;
    const { disaster, line } = (await response.json()) as { disaster: DisasterId; line: string };
    return DISASTERS.includes(disaster) && typeof line === 'string' && line ? { id: disaster, line } : null;
  } catch {
    return null;
  }
}
