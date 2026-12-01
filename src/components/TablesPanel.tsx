import { TABLE_IDS, type SimState } from '../engine/simulation';
import type { ArpRow, MacRow, RouteRow, TableId } from '../types';

export const TABLE_TITLES: Record<TableId, string> = {
  'hostA.arp': 'Host A – ARP Table',
  'swX.mac': 'Switch X – MAC Address Table',
  'router.arp': 'Router – ARP Table',
  'router.routes': 'Router – Routing Table',
  'swY.mac': 'Switch Y – MAC Address Table',
  'hostD.arp': 'Host D – ARP Table',
};

const KIND: Record<TableId, 'arp' | 'mac' | 'route'> = {
  'hostA.arp': 'arp',
  'hostD.arp': 'arp',
  'router.arp': 'arp',
  'swX.mac': 'mac',
  'swY.mac': 'mac',
  'router.routes': 'route',
};

export function TablesPanel({ state }: { state: SimState }) {
  return (
    <aside className="tables-panel" aria-label="Network tables">
      {TABLE_IDS.map((id) => {
        const hl = state.highlights[id] ?? [];
        const changed = hl.length > 0;
        const kind = KIND[id];
        const rows = state.tables[id] as (ArpRow | MacRow | RouteRow)[];
        return (
          <div key={`${id}-${changed ? state.index : 'x'}`} className={`table-card ${kind} ${changed ? 'changed' : ''}`}>
            <h3>{TABLE_TITLES[id]}</h3>
            {rows.length === 0 ? (
              <p className="empty">(empty)</p>
            ) : (
              <table>
                <tbody>
                  {rows.map((r) => {
                    const key = 'ip' in r ? r.ip : 'mac' in r ? r.mac : r.network;
                    const h = hl.find((x) => x.key === key);
                    return (
                      <tr key={key} className={h ? `row-${h.op}` : ''}>
                        {'network' in r ? (
                          <>
                            <td>{r.iface}</td>
                            <td>{r.network}</td>
                            <td>{r.type}</td>
                          </>
                        ) : 'ip' in r ? (
                          <>
                            <td>{r.ip}</td>
                            <td>{r.mac}</td>
                          </>
                        ) : (
                          <>
                            <td>{r.port}</td>
                            <td>{r.mac}</td>
                          </>
                        )}
                        {h && <td className="badge">{h.op === 'add' ? 'NEW' : 'REFRESHED'}</td>}
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            )}
          </div>
        );
      })}
      <div className="legend">
        <span className="sw arp" /> ARP <span className="sw mac" /> MAC <span className="sw route" /> Routing{' '}
        <span className="sw packet" /> Packet
      </div>
    </aside>
  );
}
