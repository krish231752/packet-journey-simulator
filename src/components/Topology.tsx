import type { CSSProperties } from 'react';
import { ADDRESSES, DEVICES, LINKS, linkBetween } from '../data/topology';
import type { DeviceId, Hop, NetworkEvent } from '../types';

/** Screen positions for the fixed topology (SVG user units). */
export const POS: Record<DeviceId, { x: number; y: number }> = {
  hostB: { x: 110, y: 95 },
  hostA: { x: 110, y: 330 },
  swX: { x: 320, y: 215 },
  router: { x: 500, y: 215 },
  swY: { x: 680, y: 215 },
  hostC: { x: 890, y: 95 },
  hostD: { x: 890, y: 330 },
};

const HOST_LABELS: Partial<Record<DeviceId, { ip: string; mac: string }>> = {
  hostA: ADDRESSES.hostA,
  hostB: ADDRESSES.hostB,
  hostC: ADDRESSES.hostC,
  hostD: ADDRESSES.hostD,
};

interface Props {
  event: NetworkEvent;
  trail: Hop[];
  /** Milliseconds per hop animation. */
  hopMs: number;
  /** Changes whenever the traversal should be (re)played. */
  playKey: string;
}

const sameLink = (h: Hop, a: DeviceId, b: DeviceId) =>
  (h.from === a && h.to === b) || (h.from === b && h.to === a);

export function Topology({ event, trail, hopMs, playKey }: Props) {
  const activeHops = event.hops.flat();
  const broadcast = event.packet?.broadcast ?? false;
  const trafficClass = broadcast ? 'broadcast' : 'unicast';

  return (
    <svg className="topology" viewBox="0 0 1000 440" role="img" aria-label="Network topology">
      <defs>
        <filter id="glow" x="-50%" y="-50%" width="200%" height="200%">
          <feGaussianBlur stdDeviation="6" result="b" />
          <feMerge>
            <feMergeNode in="b" />
            <feMergeNode in="SourceGraphic" />
          </feMerge>
        </filter>
      </defs>

      {/* Subnet bubbles */}
      <ellipse className="subnet" cx={215} cy={215} rx={200} ry={200} />
      <ellipse className="subnet" cx={785} cy={215} rx={200} ry={200} />
      <text className="subnet-label" x={215} y={428} textAnchor="middle">11.11.11.0/24</text>
      <text className="subnet-label" x={785} y={428} textAnchor="middle">22.22.22.0/24</text>

      {/* Links */}
      {LINKS.map((l) => {
        const a = POS[l.a];
        const b = POS[l.b];
        const active = activeHops.find((h) => sameLink(h, l.a, l.b));
        const traversed = !active && trail.some((h) => sameLink(h, l.a, l.b));
        const from = active ? POS[active.from] : a;
        const to = active ? POS[active.to] : b;
        return (
          <g key={l.id}>
            <line className={`link ${traversed ? 'traversed' : ''}`} x1={a.x} y1={a.y} x2={b.x} y2={b.y} />
            {active && (
              <>
                <line
                  key={`flow-${playKey}`}
                  className={`link-flow ${trafficClass}`}
                  x1={from.x}
                  y1={from.y}
                  x2={to.x}
                  y2={to.y}
                />
                <DirectionArrow from={from} to={to} cls={trafficClass} />
              </>
            )}
            <PortLabel at={a} toward={b} text={l.aPort} />
            <PortLabel at={b} toward={a} text={l.bPort} />
          </g>
        );
      })}

      {/* Devices */}
      {(Object.keys(DEVICES) as DeviceId[]).map((id) => (
        <DeviceIcon
          key={id}
          id={id}
          active={event.activeDevice === id}
          sender={event.sentBy === id && event.activeDevice !== id}
        />
      ))}

      {/* Packet(s) */}
      {event.packet && event.hops.length === 0 && (
        <PacketIcon
          key={`static-${playKey}`}
          x={POS[event.activeDevice].x}
          y={POS[event.activeDevice].y - 46}
          cls={trafficClass}
          kind={event.packet.kind}
        />
      )}
      {event.packet &&
        event.hops.map((stage, s) =>
          stage.map((h, i) => {
            if (!linkBetween(h.from, h.to)) return null;
            const p0 = POS[h.from];
            const p1 = POS[h.to];
            const style = {
              '--x0': `${p0.x}px`,
              '--y0': `${p0.y}px`,
              '--x1': `${p1.x}px`,
              '--y1': `${p1.y}px`,
              animationDuration: `${hopMs}ms`,
              animationDelay: `${s * hopMs}ms`,
            } as CSSProperties;
            return (
              <g key={`${playKey}-${s}-${i}`} className="packet-mover" style={style}>
                <PacketGlyph cls={trafficClass} kind={event.packet!.kind} />
              </g>
            );
          }),
        )}
    </svg>
  );
}

function PortLabel({ at, toward, text }: { at: { x: number; y: number }; toward: { x: number; y: number }; text: string }) {
  if (text === 'NIC') return null;
  const t = 0.28;
  const x = at.x + (toward.x - at.x) * t;
  const y = at.y + (toward.y - at.y) * t;
  const short = text.replace('Port ', '');
  const isPort = text.startsWith('Port');
  return (
    <g className="port-label">
      {isPort ? (
        <>
          <circle cx={x} cy={y} r={11} />
          <text x={x} y={y + 4} textAnchor="middle">{short}</text>
        </>
      ) : (
        <text className="iface" x={x} y={y - 10} textAnchor="middle">{text}</text>
      )}
    </g>
  );
}

function DirectionArrow({ from, to, cls }: { from: { x: number; y: number }; to: { x: number; y: number }; cls: string }) {
  const mx = (from.x + to.x) / 2;
  const my = (from.y + to.y) / 2;
  const angle = (Math.atan2(to.y - from.y, to.x - from.x) * 180) / Math.PI;
  return (
    <g transform={`translate(${mx} ${my}) rotate(${angle})`} className={`dir-arrow ${cls}`}>
      <circle r={13} />
      <path d="M -5 -6 L 6 0 L -5 6 Z" />
    </g>
  );
}

function PacketGlyph({ cls, kind }: { cls: string; kind: string }) {
  return (
    <g className={`packet ${cls}`}>
      <rect x={-15} y={-11} width={30} height={22} rx={3} />
      <path d="M -15 -10 L 0 2 L 15 -10" />
      <text y={26} textAnchor="middle">{kind === 'data' ? 'DATA' : 'ARP'}</text>
    </g>
  );
}

function PacketIcon({ x, y, cls, kind }: { x: number; y: number; cls: string; kind: string }) {
  return (
    <g transform={`translate(${x} ${y})`} className="packet-static">
      <PacketGlyph cls={cls} kind={kind} />
    </g>
  );
}

function DeviceIcon({ id, active, sender }: { id: DeviceId; active: boolean; sender: boolean }) {
  const d = DEVICES[id];
  const { x, y } = POS[id];
  const cls = `device ${d.kind} ${active ? 'active' : ''} ${sender ? 'sender' : ''}`;
  const label = HOST_LABELS[id];

  return (
    <g className={cls} transform={`translate(${x} ${y})`}>
      {active && <circle className="halo" r={44} />}
      {sender && <circle className="sender-ring" r={40} />}
      {d.kind === 'host' && (
        <g>
          <rect x={-24} y={-20} width={48} height={32} rx={4} className="body" />
          <rect x={-19} y={-15} width={38} height={22} rx={2} className="screen" />
          <rect x={-6} y={12} width={12} height={6} className="body" />
          <rect x={-16} y={18} width={32} height={4} rx={2} className="body" />
        </g>
      )}
      {d.kind === 'switch' && (
        <g>
          <rect x={-44} y={-14} width={88} height={28} rx={4} className="body" />
          {[-30, -18, -6, 6, 18, 30].map((px) => (
            <rect key={px} x={px - 4} y={-4} width={8} height={8} className="port" />
          ))}
        </g>
      )}
      {d.kind === 'router' && (
        <g>
          <ellipse cx={0} cy={10} rx={36} ry={12} className="body dark" />
          <rect x={-36} y={-8} width={72} height={18} className="body" />
          <ellipse cx={0} cy={-8} rx={36} ry={12} className="body top" />
          <path d="M -14 -12 L 14 -4 M 14 -12 L -14 -4" className="arrows" />
        </g>
      )}
      <text className="device-name" y={d.kind === 'host' ? -30 : -24} textAnchor="middle">
        {d.name}
      </text>
      {label && (
        <>
          <text className="addr" y={38} textAnchor="middle">{label.ip}</text>
          <text className="addr mac" y={52} textAnchor="middle">{label.mac}</text>
        </>
      )}
      {d.kind === 'router' && (
        <>
          <text className="addr" x={-62} y={44} textAnchor="middle">.1 · EE01</text>
          <text className="addr" x={62} y={44} textAnchor="middle">.1 · EE02</text>
        </>
      )}
    </g>
  );
}
