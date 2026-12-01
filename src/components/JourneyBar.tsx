import { DEVICES } from '../data/topology';
import type { DeviceId, NetworkEvent } from '../types';

/** The main path the packet travels; Host B and Host C hang off the switches. */
export const CHAIN: DeviceId[] = ['hostA', 'swX', 'router', 'swY', 'hostD'];

/** Map side devices onto the chain position they hang off. */
const CHAIN_POSITION: Record<DeviceId, DeviceId> = {
  hostA: 'hostA',
  hostB: 'swX',
  swX: 'swX',
  router: 'router',
  swY: 'swY',
  hostC: 'swY',
  hostD: 'hostD',
};

interface Props {
  event: NetworkEvent;
  /** Called when the user presses the arrow between chain[i] and chain[i+1]. */
  onArrow: (from: DeviceId, to: DeviceId) => void;
  onPlayJourney: (journey: NetworkEvent['journey']) => void;
  playingJourney: NetworkEvent['journey'] | null;
}

export function JourneyBar({ event, onArrow, onPlayJourney, playingJourney }: Props) {
  const reverse = event.journey === 'D-to-A';
  const hops = event.hops.flat();
  const activeChain = CHAIN_POSITION[event.activeDevice];
  const offChain = activeChain !== event.activeDevice;

  return (
    <section className="journey-bar" aria-label="Packet journey">
      <div className="journey-head">
        <h2>Packet journey</h2>
        <div className="journey-buttons">
          <button
            className={`journey-btn ${playingJourney === 'A-to-D' ? 'on' : ''}`}
            onClick={() => onPlayJourney('A-to-D')}
            title="Play steps 1-22"
          >
            <span aria-hidden>▶</span> Host A → Host D
          </button>
          <button
            className={`journey-btn ${playingJourney === 'D-to-A' ? 'on' : ''}`}
            onClick={() => onPlayJourney('D-to-A')}
            title="Play steps 23-30"
          >
            <span aria-hidden>▶</span> Host D → Host A
          </button>
        </div>
      </div>

      <div className="chain">
        {CHAIN.map((id, i) => {
          const next = CHAIN[i + 1];
          const isActive = activeChain === id;
          const arrowActive =
            next !== undefined &&
            hops.some(
              (h) =>
                (CHAIN_POSITION[h.from] === id && CHAIN_POSITION[h.to] === next) ||
                (CHAIN_POSITION[h.from] === next && CHAIN_POSITION[h.to] === id),
            ) &&
            // A flood to Host B/Host C does not move along the chain.
            hops.some((h) => CHAIN.includes(h.from) && CHAIN.includes(h.to));
          return (
            <div className="chain-item" key={id}>
              <span className={`chip ${DEVICES[id].kind} ${isActive ? 'active' : ''}`}>
                {DEVICES[id].name}
                {isActive && offChain && (
                  <small className="chip-sub"> via {DEVICES[event.activeDevice].name}</small>
                )}
              </span>
              {next && (
                <button
                  className={`chain-arrow ${arrowActive ? 'active' : ''} ${reverse ? 'reverse' : ''}`}
                  onClick={() => (reverse ? onArrow(next, id) : onArrow(id, next))}
                  title={
                    reverse
                      ? `Show traversal ${DEVICES[next].name} → ${DEVICES[id].name}`
                      : `Show traversal ${DEVICES[id].name} → ${DEVICES[next].name}`
                  }
                  aria-label={
                    reverse
                      ? `Show traversal from ${DEVICES[next].name} to ${DEVICES[id].name}`
                      : `Show traversal from ${DEVICES[id].name} to ${DEVICES[next].name}`
                  }
                >
                  {reverse ? '←' : '→'}
                </button>
              )}
            </div>
          );
        })}
      </div>
      <p className="journey-hint">
        Press an arrow to jump to the step where the packet crosses that link and replay it. The highlighted chip is the
        device holding the packet; the lit arrow shows the direction it is moving.
      </p>
    </section>
  );
}
