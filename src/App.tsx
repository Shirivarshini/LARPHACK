import { useEffect, useRef, useState } from 'react';
import { createGame } from './engine/createGame';
import type { GameHandle } from './types/game';
import { HudOverlay } from './ui/HudOverlay';

export default function App() {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const [game, setGame] = useState<GameHandle | null>(null);

  useEffect(() => {
    const handle = createGame(canvasRef.current!);
    setGame(handle);
    return () => {
      setGame(null);
      handle.destroy();
    };
  }, []);

  return (
    <div
      style={{
        position: 'relative',
        width: '100vw',
        height: '100vh',
        overflow: 'hidden',
        background: '#10131f',
        isolation: 'isolate',
      }}
    >
      <canvas ref={canvasRef} style={{ display: 'block', width: '100%', height: '100%' }} />
      {game && <HudOverlay game={game} />}
    </div>
  );
}
