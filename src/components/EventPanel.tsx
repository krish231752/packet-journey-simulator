import { DEVICES } from '../data/topology';
import { EVENTS } from '../engine/simulation';
import type { NetworkEvent, TableChange, TableId } from '../types';
import { TABLE_TITLES } from './TablesPanel';

const KIND_LABEL = {
  'arp-request': 'ARP Request',
  'arp-reply': 'ARP Reply',
  data: 'Data packet',
} as const;

function describeChange(c: TableChange): string {
  if ('ip' in c.row) return `added ${c.row.ip} → ${c.row.mac}`;
  return c.op === 'add'
    ? `learned ${c.row.mac} on port ${c.row.port}`
    : `refreshed ${c.row.mac} on port ${c.row.port} (no new entry)`;
}

export function EventPanel({ event }: { event: NetworkEvent }) {
  const p = event.packet;
  const changed = new Set<TableId>(event.tableChanges.map((c) => c.table));
  const unchanged = (Object.keys(TABLE_TITLES) as TableId[]).filter((t) => !changed.has(t));

  return (
    <section className="event-panel" aria-live="polite">
      <header>
        <span className="step-no">Step {event.id}<small> / {EVENTS.length}</small></span>
        <span className={`journey-tag ${event.journey}`}>
          {event.journey === 'A-to-D' ? 'Host A → Host D' : 'Host D → Host A'}
        </span>
      </header>
      <h2>{event.title}</h2>

      <dl className="who">
        <div>
          <dt>At device</dt>
          <dd className="at">{DEVICES[event.activeDevice].name}</dd>
        </div>
        <div>
          <dt>Last device</dt>
          <dd>{event.sentBy ? DEVICES[event.sentBy].name : '—'}</dd>
        </div>
        <div>
          <dt>Action</dt>
          <dd>{event.action}</dd>
        </div>
      </dl>

      <p className="explanation">{event.explanation}</p>
      <p className="why"><strong>Why:</strong> {event.why}</p>

      <div className="packet-card" id="packet-details">
        <h3>
          Packet details
          {p && (
            <span className={`traffic ${p.broadcast ? 'broadcast' : 'unicast'}`}>
              {KIND_LABEL[p.kind]} · {p.broadcast ? 'Broadcast' : 'Unicast'}
            </span>
          )}
        </h3>
        {p ? (
          <table>
            <tbody>
              <tr className="l2">
                <th>L2</th>
                <td>Src MAC <code>{p.srcMac ?? '—'}</code></td>
                <td>Dst MAC <code>{p.dstMac ?? '—'}</code></td>
              </tr>
              <tr className="l3">
                <th>{p.kind === 'data' ? 'L3' : 'ARP'}</th>
                <td>{p.kind === 'data' ? 'Src IP' : 'Sender IP'} <code>{p.srcIp}</code></td>
                <td>{p.kind === 'data' ? 'Dst IP' : 'Target IP'} <code>{p.dstIp}</code></td>
              </tr>
            </tbody>
          </table>
        ) : (
          <p className="muted">Data delivered — no frame in flight.</p>
        )}
        {p && p.srcMac === null && (
          <p className="muted small">No Layer 2 header at this step (not built yet, or stripped).</p>
        )}
      </div>

      <div className="changes">
        <h3>Table changes</h3>
        {event.tableChanges.length === 0 ? (
          <p className="muted">No table changed in this step.</p>
        ) : (
          <ul>
            {event.tableChanges.map((c, i) => (
              <li key={i}>
                <strong>{TABLE_TITLES[c.table]}:</strong> {describeChange(c)}
              </li>
            ))}
          </ul>
        )}
        <p className="muted small">
          Unchanged: {unchanged.map((t) => TABLE_TITLES[t]).join(', ')}.
        </p>
      </div>
    </section>
  );
}
