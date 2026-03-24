const OSRM = 'https://router.project-osrm.org'

/**
 * Calculate the most efficient driving route between pins.
 * - 2 pins: direct route
 * - 3+ pins: OSRM /trip endpoint (TSP solver) — optimises stop order automatically
 *
 * @param {Array<{ id, name, lat, lng }>} pins
 * @returns {Promise<RouteResult>}
 */
export async function calculateRoute(pins) {
  if (pins.length < 2) throw new Error('Need at least 2 pins')

  const coords = pins.map((p) => `${p.lng},${p.lat}`).join(';')

  if (pins.length === 2) {
    const url = `${OSRM}/route/v1/driving/${coords}?overview=full&geometries=geojson`
    const res = await fetch(url)
    const data = await res.json()
    if (data.code !== 'Ok') throw new Error(data.message || 'Routing failed')

    const route = data.routes[0]
    return {
      orderedPins: pins,
      geometry: route.geometry,           // GeoJSON LineString
      legs: route.legs.map((leg, i) => ({
        from: pins[i],
        to: pins[i + 1],
        duration: leg.duration,           // seconds
        distance: leg.distance,           // meters
      })),
      totalDuration: route.duration,
      totalDistance: route.distance,
    }
  }

  // 3+ pins — use OSRM trip (TSP optimisation)
  // roundtrip=false requires source/destination to be first or last (not any)
  const url =
    `${OSRM}/trip/v1/driving/${coords}` +
    `?roundtrip=false&source=first&destination=last&overview=full&geometries=geojson`
  const res = await fetch(url)
  const data = await res.json()
  if (data.code !== 'Ok') throw new Error(data.message || 'Routing failed')

  const trip = data.trips[0]

  // waypoints[] is in input order; each has waypoint_index = position in optimised trip
  const orderedPins = new Array(pins.length)
  data.waypoints.forEach((wp, inputIdx) => {
    orderedPins[wp.waypoint_index] = pins[inputIdx]
  })

  return {
    orderedPins,
    geometry: trip.geometry,
    legs: trip.legs.map((leg, i) => ({
      from: orderedPins[i],
      to: orderedPins[i + 1],
      duration: leg.duration,
      distance: leg.distance,
    })),
    totalDuration: trip.duration,
    totalDistance: trip.distance,
  }
}

/** Format seconds → "1h 23m" or "45m" */
export function formatDuration(seconds) {
  const h = Math.floor(seconds / 3600)
  const m = Math.round((seconds % 3600) / 60)
  if (h === 0) return `${m}m`
  return m > 0 ? `${h}h ${m}m` : `${h}h`
}

/** Format meters → "12.3 km" or "450 m" */
export function formatDistance(meters) {
  if (meters >= 1000) return `${(meters / 1000).toFixed(1)} km`
  return `${Math.round(meters)} m`
}
