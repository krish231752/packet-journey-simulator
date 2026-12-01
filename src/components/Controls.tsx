import { EVENTS } from '../engine/simulation';

interface Props {
  index: number;
  playing: boolean;
  speed: number;
  onPrev: () => void;
  onNext: () => void;
  onPlay: () => void;
  onPause: () => void;
  onReset: () => void;
  onReplay: () => void;
  onSpeed: (s: number) => void;
  onJump: (i: number) => void;
}

const SPEEDS = [0.5, 1, 1.5, 2];

export function Controls(p: Props) {
  const last = EVENTS.length - 1;
  return (
    <section className="controls" aria-label="Simulation controls">
      <div className="control-row">
        <button onClick={p.onReset} title="Reset to step 1">⟲ Reset</button>
        <button onClick={p.onPrev} disabled={p.index === 0} title="Previous step">◀ Prev</button>
        {p.playing ? (
          <button className="primary" onClick={p.onPause}>❚❚ Pause</button>
        ) : (
          <button className="primary" onClick={p.onPlay} disabled={p.index === last}>▶ Play</button>
        )}
        <button onClick={p.onNext} disabled={p.index === last} title="Next step">Next ▶</button>
        <button onClick={p.onReplay} title="Replay this step's packet traversal" className="replay">
          ➜ Show traversal
        </button>
        <label className="speed">
          Speed
          <select value={p.speed} onChange={(e) => p.onSpeed(Number(e.target.value))}>
            {SPEEDS.map((s) => (
              <option key={s} value={s}>{s}×</option>
            ))}
          </select>
        </label>
      </div>
      <ol className="timeline" aria-label="Steps">
        {EVENTS.map((e, i) => (
          <li key={e.id}>
            <button
              className={`step ${e.journey} ${i === p.index ? 'current' : ''} ${i < p.index ? 'done' : ''}`}
              onClick={() => p.onJump(i)}
              title={`${e.id}. ${e.title}`}
              aria-current={i === p.index ? 'step' : undefined}
            >
              {e.id}
            </button>
          </li>
        ))}
      </ol>
    </section>
  );
}
