# RouteMapper

**RouteMapper** is a browser-based route planning tool that lets you drop pins on an interactive map, bulk-import addresses from Excel, and instantly calculate optimised multi-stop driving routes — no account, no API key, no install required.

Built with Vite + React + react-leaflet. Routing powered by the free [OSRM](https://project-osrm.org/) engine; geocoding by [Nominatim](https://nominatim.openstreetmap.org/). All data lives in memory — nothing is sent to a server or stored.

---

## Use Cases

**Field sales & account management**
Load a list of client addresses from your CRM export, let RouteMapper reorder them into the most efficient visit sequence, and head out — no manual planning needed.

**Last-mile delivery planning**
Paste a day's delivery addresses into a spreadsheet, import it, and get an optimised driving order with per-leg distance and travel time at a glance.

**Service & maintenance rounds**
Technicians visiting multiple sites can plan their day by importing a job list and letting the TSP solver find the shortest loop.

**Event scouting / location research**
Quickly pin candidate venues, photo locations, or survey sites and visually compare distances before committing to an itinerary.

**Road trips**
Plan a multi-city trip across Europe — add stops manually or from a spreadsheet, optimise the order, and see the total drive time before you leave.

---

## How to Use

### 1. Add pins manually
Click anywhere on the map. A modal appears — fill in a label and optional notes, then click **Add Pin**. The pin appears on the map and in the sidebar's **Pins** tab.

To delete a pin: click its marker → **Delete** in the popup, or press **×** next to it in the sidebar.

### 2. Import addresses from Excel
Go to **Sidebar → Import tab** and upload a `.xlsx` file.

Expected column layout:

| A — Name | B — Address | C — City | D — Notes |
|---|---|---|---|
| Office | Kalverstraat 1 | Amsterdam | HQ |
| Warehouse | Industrieweg 5 | Rotterdam | |
| Client | Marktstraat 12 | Utrecht | Visit Fri |

- A header row is automatically detected and skipped
- **Address** and **City** are required; Name and Notes are optional
- Addresses are geocoded via Nominatim (1 req/s rate limit — a 20-row import takes ~22 s; a progress bar is shown)

### 3. Plan a route
Go to **Sidebar → Route tab**.

1. Check the stops you want to visit
2. Click **Get Route** (2 stops) or **Optimise N stops** (3+ stops)
3. The map draws the route as a purple line with numbered stops in optimal order
4. The sidebar shows per-leg travel time and distance, plus the total

With 3+ stops, the [OSRM Trip endpoint](https://project-osrm.org/) solves the Travelling Salesman Problem (TSP) to find the most time-efficient visit order automatically.

| Stops | Endpoint | Behaviour |
|---|---|---|
| 2 | OSRM `/route` | Direct A → B |
| 3+ | OSRM `/trip` | TSP — stops reordered for minimum drive time |

---

## Getting Started

```bash
npm install
npm run dev
```

Open [http://localhost:5173](http://localhost:5173).

```bash
npm run build    # production build → dist/
npm run preview  # preview the build locally
```

---

## Stack

| Package | Purpose |
|---|---|
| [Vite](https://vitejs.dev/) | Dev server & bundler |
| [React](https://react.dev/) | UI components |
| [react-leaflet](https://react-leaflet.js.org/) | Leaflet map wrapper for React |
| [Leaflet](https://leafletjs.com/) | Interactive map engine |
| [CARTO basemaps](https://carto.com/basemaps/) | Free dark map tiles (no API key) |
| [SheetJS (xlsx)](https://sheetjs.com/) | Excel file parsing |
| [Nominatim](https://nominatim.openstreetmap.org/) | Free OSM address geocoding |
| [OSRM](https://project-osrm.org/) | Free routing engine — driving directions + TSP optimisation |

No database. No login. All pin data lives in React state and resets on page refresh.

---

## Project Structure

```
routemapper/
├── index.html
├── vite.config.js
├── package.json
├── src/
│   ├── main.jsx              # React entry point
│   ├── App.jsx               # Root component, pin state
│   ├── index.css             # Global styles
│   ├── components/
│   │   ├── MapView.jsx       # Leaflet map, click-to-add, markers, route polyline
│   │   ├── AddPinModal.jsx   # Modal shown on map click
│   │   ├── Sidebar.jsx       # Sidebar shell + tab navigation
│   │   ├── PinList.jsx       # List of current pins
│   │   ├── RoutePanel.jsx    # Stop selection + route results
│   │   └── ExcelImport.jsx   # Excel upload + geocoding UI
│   └── utils/
│       ├── geocode.js        # Nominatim geocoding helper
│       ├── excelParser.js    # SheetJS Excel parser
│       └── routing.js        # OSRM route + TSP trip API
```
