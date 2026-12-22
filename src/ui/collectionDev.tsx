// Test page for the collection sheet. Pick a case in the address: /collection-dev.html#some
import { useEffect, useState } from 'react';
import { createRoot } from 'react-dom/client';
import { EXCUSE_IDS, UNLOCK_IDS, UNLOCKS } from '../progress';
import type { ExcuseId, GameActions, Look, UnlockId } from '../types/game';
import { Collection } from './Collection';
import '../styles/hud.css';

interface CollectionCase {
  excuses: readonly ExcuseId[];
  unlocks: readonly UnlockId[];
  look: Look;
}

const cases: Record<string, CollectionCase> = {
  empty: {
    excuses: [],
    unlocks: [],
    look: { hoodie: null, poster: null, lamp: null },
  },
  some: {
    excuses: ['dead_laptop', 'file_ate_it', 'overslept'],
    unlocks: ['poster_cat', 'hoodie_teal'],
    look: { hoodie: 'hoodie_teal', poster: null, lamp: null },
  },
  all: {
    excuses: EXCUSE_IDS,
    unlocks: UNLOCK_IDS,
    look: { hoodie: 'hoodie_gold', poster: 'poster_space', lamp: 'lamp_mint' },
  },
};

const log: string[] = [];
Object.assign(window, { log });
const record = (name: string) => (value?: unknown) => void log.push(value === undefined ? name : `${name}:${value}`);

function Dev() {
  const [name, setName] = useState(location.hash.slice(1) || 'some');
  const entry = cases[name] ?? cases.some;
  const [look, setLook] = useState<Look>(entry.look);

  useEffect(() => {
    const onHash = () => {
      const next = location.hash.slice(1) || 'some';
      setName(next);
      setLook((cases[next] ?? cases.some).look);
    };
    window.addEventListener('hashchange', onHash);
    return () => window.removeEventListener('hashchange', onHash);
  }, []);

  const actions: GameActions = {
    start: record('start'),
    toTitle: record('toTitle'),
    open: record('open'),
    close: record('close'),
    act: record('act'),
    hold: record('hold'),
    pause: record('pause'),
    toggleMute: record('toggleMute'),
    wear: (id: UnlockId) => {
      record('wear')(id);
      const kind = UNLOCKS[id].kind;
      setLook((prev) => ({ ...prev, [kind]: prev[kind] === id ? null : id }));
    },
  };

  return (
    <Collection
      key={name}
      excuses={entry.excuses}
      unlocks={entry.unlocks}
      look={look}
      actions={actions}
      onClose={record('close')}
    />
  );
}

createRoot(document.getElementById('root')!).render(<Dev />);
