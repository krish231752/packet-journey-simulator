// Core domain types. Everything the UI shows is derived from these.

export type DeviceId = 'hostA' | 'hostB' | 'hostC' | 'hostD' | 'swX' | 'swY' | 'router';

export type TableId = 'hostA.arp' | 'hostD.arp' | 'router.arp' | 'swX.mac' | 'swY.mac' | 'router.routes';

export interface Device {
  id: DeviceId;
  kind: 'host' | 'switch' | 'router';
  name: string;
  /** Interface / port labels, e.g. ["Fa0"] or ["ETH1", "ETH2"] */
  interfaces: string[];
}

export interface Link {
  id: string;
  a: DeviceId;
  /** Port / interface label on device a, e.g. "Port 2" or "ETH1" */
  aPort: string;
  b: DeviceId;
  bPort: string;
}

/** A single hop a frame travels over a link during an event. */
export interface Hop {
  from: DeviceId;
  to: DeviceId;
}

export interface ArpRow {
  ip: string;
  mac: string;
}

export interface MacRow {
  mac: string;
  port: number;
}

export interface RouteRow {
  network: string;
  iface: string;
  type: 'DC';
}

export type TableRow = ArpRow | MacRow | RouteRow;

/**
 * A change to one table. `add` inserts a new row, `refresh` re-confirms an
 * existing row (the content is unchanged, the device just updates its timer).
 */
export type TableChange =
  | { table: 'hostA.arp' | 'hostD.arp' | 'router.arp'; op: 'add'; row: ArpRow }
  | { table: 'swX.mac' | 'swY.mac'; op: 'add' | 'refresh'; row: MacRow };

export type PacketKind = 'arp-request' | 'arp-reply' | 'data';

/**
 * Packet as seen during an event. `srcMac`/`dstMac` are null when no Layer 2
 * header is present (before it is built, or after it has been stripped).
 */
export interface PacketInfo {
  kind: PacketKind;
  /** L3 source and destination IP (for ARP: sender and target protocol address). */
  srcIp: string;
  dstIp: string;
  srcMac: string | null;
  dstMac: string | null;
  /** true when the frame is sent to FFFF.FFFF.FFFF (flooding), false when unicast. */
  broadcast: boolean;
}

export interface NetworkEvent {
  /** 1-based step number shown to the user. */
  id: number;
  title: string;
  /** Device currently holding the packet (processing this step). */
  activeDevice: DeviceId;
  /** Device that sent this frame in this step, if any. */
  sentBy?: DeviceId;
  /** Hops animated in this step. Outer array = sequential stages, inner = parallel hops. */
  hops: Hop[][];
  /** Packet on the wire during this step; null when no frame is in flight. */
  packet: PacketInfo | null;
  /** Journey direction this step belongs to. */
  journey: 'A-to-D' | 'D-to-A';
  /** Short processing action (device-level), shown in the event list. */
  action: string;
  /** Detailed English explanation. */
  explanation: string;
  /** Why the device is processing or forwarding the frame. */
  why: string;
  tableChanges: TableChange[];
}
