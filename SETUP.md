# Packet Journey Simulator: Setup Guide

An interactive, step-by-step simulation of a packet travelling
**Host A → Switch X → Router → Switch Y → Host D** and back (30 steps).
At every step it shows how the ARP tables, the switch MAC address tables and the routing table change.

Unzip `packet-journey-v0.1.0.zip` anywhere, then pick **one** of the three options below.

---

## Option 1: Quickest (no install)

Double-click **`packet-journey-standalone.html`**. It opens in your default browser.
If that browser is not Chrome, right-click the file and choose **Open with → Google Chrome**.

Everything is inlined in that one file, so it works offline and needs no server.

---

## Option 2: Run on Chrome localhost (recommended for teams)

Requires **Node.js 18 or later** ([nodejs.org](https://nodejs.org)). Check it with `node -v`.
No `npm install` is needed: the app is already built in `dist/`.

**Windows:** double-click **`start.bat`**. It starts a local server and opens Chrome at
**http://localhost:8080**. Keep the black console window open while you use the app, and close it to stop.

**Any OS (terminal):**

```
cd packet-journey-v0.1.0
node scripts/serve.mjs 8080
```

Then open Chrome and go to **http://localhost:8080**.

If port 8080 is busy, use another one, for example `node scripts/serve.mjs 8090`, and open http://localhost:8090.

> Alternative without Node: if Python is installed, run `python -m http.server 8080` inside the `dist` folder and open http://localhost:8080.

---

## Option 3: Developers (edit the source)

```
cd packet-journey-v0.1.0
npm install
npm run dev
```

Open **http://localhost:5173** in Chrome. Edits under `src/` reload instantly.

| Command | What it does |
| --- | --- |
| `npm run dev` | Development server with hot reload (port 5173) |
| `npm run build` | Type-check and build to `dist/` |
| `npm run serve` | Serve the built `dist/` on http://localhost:8080 |
| `npm run package` | Rebuild and create a new shareable zip in `release/` (Windows PowerShell) |

The steps, packet headers, table changes and explanations are all in **`src/data/events.ts`**.
Devices and addressing are in **`src/data/topology.ts`**.

---

## How to use the app

- **Packet journey bar (top):** press **▶ Host A → Host D** (steps 1–22) or **▶ Host D → Host A** (steps 23–30) to play the whole journey.
  - Press an **arrow** between two devices to jump to the step where the packet crosses that link and watch it travel. Press it again to see the next crossing, for example the ARP request first and then the data packet.
  - The highlighted chip is the device holding the packet.
- **Topology:** the moving envelope is the packet.
  - **Blue** means unicast and **orange** means broadcast (flooded).
  - The **yellow glow** marks the device processing the packet.
  - **Purple** links show the path already travelled in this journey.
- **Controls:**
  - **Reset**, **Prev**, **Play/Pause** and **Next** move through the steps.
  - **Show traversal** replays the current step's animation.
  - **Speed** runs from 0.5× to 2×.
  - Clicking a step number (1–30) jumps to that step.
  - Keyboard: **← / →** move one step, **Space** plays or pauses.
- **Step panel:** explains what happened and why. It also shows the L2 and L3 packet headers and lists which tables changed.
- **Event List:** a Packet Tracer-style list. Click a row or its Info box to jump to that step.
- **Tables (right):** ARP tables are blue, MAC tables are orange and the routing table is green. A newly added row is marked **NEW**, and a re-confirmed switch entry is marked **REFRESHED**.

---

## Troubleshooting

| Problem | Fix |
| --- | --- |
| `start.bat` says Node.js is not installed | Install Node.js 18+ or use Option 1 |
| "Port 8080 is busy" | Run `node scripts/serve.mjs 8090` and open http://localhost:8090 |
| Blank page after opening `dist/index.html` directly | Pages under `dist/` must be served over http. Use Option 1 or Option 2 |
| Animations look stuck | Hard-refresh with **Ctrl+Shift+R**, or press **Show traversal** |
