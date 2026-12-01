# Packet Journey Simulator

Step-by-step simulation of a packet going Host A → Switch X → Router → Switch Y → Host D and back (30 steps).
It shows how the ARP, MAC address and routing tables change at each step.

## Run

```
npm install
npm run dev
```

Open http://localhost:5173.

## Structure

| Path | Purpose |
| --- | --- |
| `src/data/topology.ts` | Devices, addresses, links and ports |
| `src/data/events.ts` | The 30 steps: hops, packet headers, table changes, explanations |
| `src/engine/simulation.ts` | `stateAt(i)` replays steps 1..i from scratch, so Prev/jump/Reset always give consistent tables |
| `src/components/` | Journey bar, SVG topology, controls/timeline, event panel, event list, tables |

Table changes are stored only in `events.ts`. Components render whatever `stateAt` returns.
