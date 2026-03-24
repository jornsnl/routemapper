/**
 * Geocode an address using Nominatim (free OSM geocoder, no API key needed).
 * Rate limit: 1 request/second — bulk imports are throttled automatically.
 *
 * @param {string} address  e.g. "Kalverstraat 1"
 * @param {string} city     e.g. "Amsterdam"
 * @returns {{ lat: number, lng: number } | null}
 */
export async function geocodeAddress(address, city) {
  const query = encodeURIComponent(`${address}, ${city}, Netherlands`)
  const url = `https://nominatim.openstreetmap.org/search?q=${query}&format=json&limit=1&countrycodes=nl`

  const res = await fetch(url, {
    headers: { 'Accept-Language': 'en' },
  })

  if (!res.ok) return null

  const data = await res.json()
  if (!data.length) return null

  return {
    lat: parseFloat(data[0].lat),
    lng: parseFloat(data[0].lon),
  }
}

/** Wait ms milliseconds — used to throttle bulk geocoding */
export const sleep = (ms) => new Promise((r) => setTimeout(r, ms))
