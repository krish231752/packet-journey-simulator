import { useEffect, useRef } from 'react';
import { DEVICES } from '../data/topology';
import { EVENTS } from '../engine/simulation';

const TYPE = { 'arp-request': 'ARP', 'arp-reply': 'ARP', data: 'DATA' } as const;

/** Packet Tracer style event list: one row per step up to the current one. */
export function EventList({ index, onJump }: { index: number; onJump: (i: number) => void }) {
  const currentRef = useRef<HTMLTableRowElement>(null);

  useEffect(() => {
    currentRef.current?.scrollIntoView({ block: 'nearest' });
  }, [index]);

  return (
    <section className="event-list" aria-label="Event list">
      <h3>Event List</h3>
      <div className="event-list-scroll">
        <table>
          <thead>
            <tr>
              <th>Vis.</th>
              <th>Step</th>
              <th>Last Device</th>
              <th>At Device</th>
              <th>Type</th>
              <th>Info</th>
            </tr>
          </thead>
          <tbody>
            {EVENTS.slice(0, index + 1).map((e, i) => (
              <tr
                key={e.id}
                ref={i === index ? currentRef : undefined}
                className={i === index ? 'current' : ''}
                onClick={() => onJump(i)}
              >
                <td>{i === index ? '👁' : ''}</td>
                <td>{e.id}</td>
                <td>{e.sentBy ? DEVICES[e.sentBy].name : '—'}</td>
                <td>{DEVICES[e.activeDevice].name}</td>
                <td>{e.packet ? TYPE[e.packet.kind] : '—'}</td>
                <td>
                  <button
                    className={`info-box ${e.packet?.kind ?? 'none'}`}
                    title={`Show packet details for step ${e.id}`}
                    onClick={(ev) => {
                      ev.stopPropagation();
                      onJump(i);
                      requestAnimationFrame(() =>
                        document.getElementById('packet-details')?.scrollIntoView({ block: 'nearest', behavior: 'smooth' }),
                      );
                    }}
                  />
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </section>
  );
}
