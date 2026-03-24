import { MapContainer, TileLayer, Marker, Popup, Polyline, useMapEvents } from 'react-leaflet'
import L from 'leaflet'
import 'leaflet/dist/leaflet.css'
import { useState } from 'react'
import AddPinModal from './AddPinModal.jsx'

// Fix default marker icons broken by Vite's asset handling
delete L.Icon.Default.prototype._getIconUrl
L.Icon.Default.mergeOptions({
  iconRetinaUrl: 'https://unpkg.com/leaflet@1.9.4/dist/images/marker-icon-2x.png',
  iconUrl: 'https://unpkg.com/leaflet@1.9.4/dist/images/marker-icon.png',
  shadowUrl: 'https://unpkg.com/leaflet@1.9.4/dist/images/marker-shadow.png',
})

// Netherlands center
const NL_CENTER = [52.3676, 4.9041]
const NL_ZOOM = 8

function ClickHandler({ onMapClick }) {
  useMapEvents({
    click(e) {
      onMapClick(e.latlng)
    },
  })
  return null
}

/** Convert OSRM GeoJSON LineString coordinates [lng,lat] → Leaflet [lat,lng] */
function geojsonToLatLngs(geometry) {
  return geometry.coordinates.map(([lng, lat]) => [lat, lng])
}

export default function MapView({ pins, route, onAddPin, onDeletePin }) {
  const [pendingLatLng, setPendingLatLng] = useState(null)

  const handleMapClick = (latlng) => {
    setPendingLatLng(latlng)
  }

  const handleModalConfirm = ({ name, notes }) => {
    onAddPin({
      lat: pendingLatLng.lat,
      lng: pendingLatLng.lng,
      name: name || 'Pin',
      notes: notes || '',
    })
    setPendingLatLng(null)
  }

  return (
    <div style={{ flex: 1, position: 'relative' }}>
      <MapContainer center={NL_CENTER} zoom={NL_ZOOM} style={{ height: '100%', width: '100%' }}>
        <TileLayer
          url="https://{s}.basemaps.cartocdn.com/dark_all/{z}/{x}/{y}{r}.png"
          attribution='&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a> contributors &copy; <a href="https://carto.com/">CARTO</a>'
          subdomains="abcd"
          maxZoom={20}
        />
        <ClickHandler onMapClick={handleMapClick} />

        {/* Route polyline */}
        {route?.geometry && (
          <>
            {/* Glow layer */}
            <Polyline
              positions={geojsonToLatLngs(route.geometry)}
              pathOptions={{ color: '#00ff41', weight: 10, opacity: 0.15 }}
            />
            {/* Main line */}
            <Polyline
              positions={geojsonToLatLngs(route.geometry)}
              pathOptions={{ color: '#00ff41', weight: 2.5, opacity: 1 }}
            />
          </>
        )}

        {pins.map((pin, idx) => {
          // Number markers for pins that are part of the active route
          const routeIdx = route
            ? route.orderedPins.findIndex((p) => p.id === pin.id)
            : -1
          const isRouted = routeIdx !== -1

          const icon = isRouted
            ? L.divIcon({
                className: '',
                html: `<div style="
                  width:24px;height:24px;border-radius:2px;
                  background:#00ff41;border:2px solid #000;
                  color:#000;font-size:11px;font-weight:900;
                  font-family:'Courier New',monospace;
                  display:flex;align-items:center;justify-content:center;
                  box-shadow:0 0 10px #00ff4199,0 0 20px #00ff4144;">
                  ${routeIdx + 1}
                </div>`,
                iconSize: [26, 26],
                iconAnchor: [13, 13],
              })
            : undefined // default Leaflet marker

          return (
            <Marker key={pin.id} position={[pin.lat, pin.lng]} icon={icon || new L.Icon.Default()}>
              <Popup>
                <div style={{ minWidth: 140 }}>
                  <strong style={{ fontSize: 14 }}>
                    {isRouted && <span style={{ color: '#7b68ee' }}>#{routeIdx + 1} </span>}
                    {pin.name}
                  </strong>
                  {pin.address && (
                    <div style={{ fontSize: 12, color: '#aaa', marginTop: 2 }}>
                      {pin.address}{pin.city ? `, ${pin.city}` : ''}
                    </div>
                  )}
                  {pin.notes && (
                    <div style={{ fontSize: 12, marginTop: 4 }}>{pin.notes}</div>
                  )}
                  <button
                    onClick={() => onDeletePin(pin.id)}
                    style={{
                      marginTop: 8,
                      background: 'transparent',
                      color: '#ff0040',
                      border: '1px solid #ff004055',
                      borderRadius: 2,
                      padding: '3px 10px',
                      cursor: 'pointer',
                      fontSize: 10,
                      fontFamily: "'Courier New', monospace",
                      letterSpacing: '1px',
                      textTransform: 'uppercase',
                    }}
                  >
                    Delete
                  </button>
                </div>
              </Popup>
            </Marker>
          )
        })}
      </MapContainer>

      {pendingLatLng && (
        <AddPinModal
          onConfirm={handleModalConfirm}
          onCancel={() => setPendingLatLng(null)}
        />
      )}
    </div>
  )
}
