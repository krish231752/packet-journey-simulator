import { useCallback, useEffect, useMemo, useState } from 'react';
import { Controls } from './components/Controls';
import { EventList } from './components/EventList';
import { EventPanel } from './components/EventPanel';
import { CHAIN, JourneyBar } from './components/JourneyBar';
import { TablesPanel } from './components/TablesPanel';
import { Topology } from './components/Topology';
import { EVENTS, journeyRange, stateAt } from './engine/simulation';
import type { DeviceId, NetworkEvent } from './types';

const LAST = EVENTS.length - 1;

export default function App() {
  const [index, setIndex] = useState(0);
  const [playing, setPlaying] = useState(false);
  const [speed, setSpeed] = useState(1);
  const [replay, setReplay] = useState(0);
  const [stopAt, setStopAt] = useState(LAST);
  const [playingJourney, setPlayingJourney] = useState<NetworkEvent['journey'] | null>(null);

  const state = useMemo(() => stateAt(index), [index]);
  const hopMs = Math.round(1000 / speed);
  const playKey = `${index}-${replay}`;

  const stop = useCallback(() => {
    setPlaying(false);
    setPlayingJourney(null);
  }, []);

  // Auto-advance while playing: wait for this step's hops to finish, then a short dwell.
  useEffect(() => {
    if (!playing) return;
    const stages = Math.max(1, state.event.hops.length);
    const delay = stages * hopMs + Math.round(1100 / speed);
    const t = window.setTimeout(() => {
      if (index >= stopAt) stop();
      else setIndex(index + 1);
    }, delay);
    return () => window.clearTimeout(t);
  }, [playing, index, stopAt, hopMs, speed, state.event.hops.length, stop]);

  const go = (i: number) => {
    stop();
    setIndex(Math.max(0, Math.min(LAST, i)));
  };

  const onPlay = () => {
    setStopAt(LAST);
    setPlayingJourney(null);
    setPlaying(true);
  };

  const onPlayJourney = (j: NetworkEvent['journey']) => {
    const [first, last] = journeyRange(j);
    setIndex(first);
    setReplay((r) => r + 1);
    setStopAt(last);
    setPlayingJourney(j);
    setPlaying(true);
  };

  const onArrow = (from: DeviceId, to: DeviceId) => {
    const journey: NetworkEvent['journey'] = CHAIN.indexOf(from) < CHAIN.indexOf(to) ? 'A-to-D' : 'D-to-A';
    const candidates = EVENTS.map((e, i) => ({ e, i }))
      .filter(({ e }) => e.journey === journey && e.hops.flat().some((h) => h.from === from && h.to === to))
      .map(({ i }) => i);
    if (candidates.length === 0) return;
    const nextHit = candidates.find((i) => i > index) ?? candidates[0];
    stop();
    setIndex(nextHit);
    setReplay((r) => r + 1);
  };

  // Keyboard: ← / → step, space play/pause.
  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if ((e.target as HTMLElement)?.tagName === 'SELECT') return;
      if (e.key === 'ArrowRight') go(index + 1);
      else if (e.key === 'ArrowLeft') go(index - 1);
      else if (e.key === ' ') {
        e.preventDefault();
        if (playing) stop();
        else onPlay();
      }
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  });

  return (
    <div className="app">
      <header className="app-header">
        <h1>Packet Journey Simulator</h1>
        <p>Host A → Switch X → Router → Switch Y → Host D, and back. 30 steps.</p>
      </header>

      <JourneyBar event={state.event} onArrow={onArrow} onPlayJourney={onPlayJourney} playingJourney={playingJourney} />

      <div className="layout">
        <div className="main-col">
          <section className="panel topology-panel" aria-label="Network topology">
            <Topology event={state.event} trail={state.trail} hopMs={hopMs} playKey={playKey} />
            <div className="traffic-legend">
              <span><i className="lg unicast" /> Unicast</span>
              <span><i className="lg broadcast" /> Broadcast (flooded)</span>
              <span><i className="lg trail" /> Path travelled this journey</span>
              <span><i className="lg active-dev" /> Device holding the packet</span>
            </div>
          </section>

          <Controls
            index={index}
            playing={playing}
            speed={speed}
            onPrev={() => go(index - 1)}
            onNext={() => go(index + 1)}
            onPlay={onPlay}
            onPause={stop}
            onReset={() => {
              go(0);
              setReplay((r) => r + 1);
            }}
            onReplay={() => setReplay((r) => r + 1)}
            onSpeed={setSpeed}
            onJump={go}
          />

          <div className="lower">
            <EventPanel event={state.event} />
            <EventList index={index} onJump={go} />
          </div>
        </div>

        <TablesPanel state={state} />
      </div>
    </div>
  );
}
