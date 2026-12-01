import { EVENTS } from '../data/events';
import { INITIAL_ROUTES } from '../data/topology';
import type { ArpRow, Hop, MacRow, NetworkEvent, RouteRow, TableChange, TableId } from '../types';

export interface Tables {
  'hostA.arp': ArpRow[];
  'hostD.arp': ArpRow[];
  'router.arp': ArpRow[];
  'swX.mac': MacRow[];
  'swY.mac': MacRow[];
  'router.routes': RouteRow[];
}

export const TABLE_IDS: TableId[] = ['hostA.arp', 'swX.mac', 'router.arp', 'router.routes', 'swY.mac', 'hostD.arp'];

export interface RowHighlight {
  key: string;
  op: 'add' | 'refresh';
}

export interface SimState {
  /** 0-based index into EVENTS. */
  index: number;
  event: NetworkEvent;
  tables: Tables;
  /** Rows touched by the current event, per table. */
  highlights: Partial<Record<TableId, RowHighlight[]>>;
  /** All hops already completed in the current journey (for the trail). */
  trail: Hop[];
}

export function initialTables(): Tables {
  return {
    'hostA.arp': [],
    'hostD.arp': [],
    'router.arp': [],
    'swX.mac': [],
    'swY.mac': [],
    'router.routes': INITIAL_ROUTES.map((r) => ({ ...r })),
  };
}

export function rowKey(change: TableChange): string {
  return 'ip' in change.row ? change.row.ip : change.row.mac;
}

/** Apply one event's table changes, returning new tables (input is not mutated). */
export function applyChanges(tables: Tables, changes: TableChange[]): Tables {
  const next: Tables = { ...tables };
  for (const change of changes) {
    if (change.op === 'refresh') continue; // content unchanged; only highlighted
    if (change.table === 'swX.mac' || change.table === 'swY.mac') {
      const row = change.row;
      next[change.table] = [...next[change.table].filter((r) => r.mac !== row.mac), row];
    } else {
      const row = change.row as ArpRow;
      next[change.table] = [...next[change.table].filter((r) => r.ip !== row.ip), row];
    }
  }
  return next;
}

/**
 * Rebuild the full network state at `index` by replaying every event from the
 * start. This is what keeps Previous / timeline jumps / Reset consistent.
 */
export function stateAt(index: number): SimState {
  const clamped = Math.max(0, Math.min(EVENTS.length - 1, index));
  let tables = initialTables();
  for (let i = 0; i <= clamped; i++) {
    tables = applyChanges(tables, EVENTS[i].tableChanges);
  }
  const event = EVENTS[clamped];

  const highlights: SimState['highlights'] = {};
  for (const change of event.tableChanges) {
    (highlights[change.table] ??= []).push({ key: rowKey(change), op: change.op });
  }

  const trail: Hop[] = [];
  for (let i = 0; i < clamped; i++) {
    if (EVENTS[i].journey === event.journey) trail.push(...EVENTS[i].hops.flat());
  }

  return { index: clamped, event, tables, highlights, trail };
}

/** First and last event index of each journey. */
export function journeyRange(journey: NetworkEvent['journey']): [number, number] {
  const first = EVENTS.findIndex((e) => e.journey === journey);
  let last = first;
  EVENTS.forEach((e, i) => {
    if (e.journey === journey) last = i;
  });
  return [first, last];
}

export const EVENT_COUNT = EVENTS.length;
export { EVENTS };
