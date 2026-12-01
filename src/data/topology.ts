import type { Device, DeviceId, Link } from '../types';

export const DEVICES: Record<DeviceId, Device> = {
  hostA: { id: 'hostA', kind: 'host', name: 'Host A', interfaces: ['NIC'] },
  hostB: { id: 'hostB', kind: 'host', name: 'Host B', interfaces: ['NIC'] },
  hostC: { id: 'hostC', kind: 'host', name: 'Host C', interfaces: ['NIC'] },
  hostD: { id: 'hostD', kind: 'host', name: 'Host D', interfaces: ['NIC'] },
  swX: { id: 'swX', kind: 'switch', name: 'Switch X', interfaces: ['1', '2', '3'] },
  swY: { id: 'swY', kind: 'switch', name: 'Switch Y', interfaces: ['4', '5', '6'] },
  router: { id: 'router', kind: 'router', name: 'Router', interfaces: ['ETH1', 'ETH2'] },
};

/** Host and router addressing as given in the specification. */
export const ADDRESSES = {
  hostA: { ip: '11.11.11.10', mask: '/24', mac: 'AAAA.AAAA.AAAA', gateway: '11.11.11.1' },
  hostB: { ip: '11.11.11.20', mask: '/24', mac: 'BBBB.BBBB.BBBB' },
  router1: { ip: '11.11.11.1', mask: '/24', mac: 'EE01.EE01.EE01' },
  router2: { ip: '22.22.22.1', mask: '/24', mac: 'EE02.EE02.EE02' },
  hostC: { ip: '22.22.22.30', mask: '/24', mac: 'CCCC.CCCC.CCCC' },
  hostD: { ip: '22.22.22.40', mask: '/24', mac: 'DDDD.DDDD.DDDD', gateway: '22.22.22.1' },
} as const;

export const BROADCAST_MAC = 'FFFF.FFFF.FFFF';

/**
 * Physical links. Switch X: Port 1 = Host B, Port 2 = Host A, Port 3 = Router ETH1.
 * Switch Y: Port 4 = Router ETH2, Port 5 = Host D, Port 6 = Host C.
 */
export const LINKS: Link[] = [
  { id: 'B-X', a: 'hostB', aPort: 'NIC', b: 'swX', bPort: 'Port 1' },
  { id: 'A-X', a: 'hostA', aPort: 'NIC', b: 'swX', bPort: 'Port 2' },
  { id: 'X-R', a: 'swX', aPort: 'Port 3', b: 'router', bPort: 'ETH1' },
  { id: 'R-Y', a: 'router', aPort: 'ETH2', b: 'swY', bPort: 'Port 4' },
  { id: 'Y-D', a: 'swY', aPort: 'Port 5', b: 'hostD', bPort: 'NIC' },
  { id: 'Y-C', a: 'swY', aPort: 'Port 6', b: 'hostC', bPort: 'NIC' },
];

/** Find the link connecting two devices, regardless of direction. */
export function linkBetween(from: DeviceId, to: DeviceId): Link | undefined {
  return LINKS.find((l) => (l.a === from && l.b === to) || (l.a === to && l.b === from));
}

/** Initial routing table, populated before any traffic (directly connected networks). */
export const INITIAL_ROUTES = [
  { network: '11.11.11.0/24', iface: 'eth1', type: 'DC' as const },
  { network: '22.22.22.0/24', iface: 'eth2', type: 'DC' as const },
];
