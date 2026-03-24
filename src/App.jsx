import { useState, useCallback } from 'react'
import MapView from './components/MapView.jsx'
import Sidebar from './components/Sidebar.jsx'

export default function App() {
  const [pins, setPins] = useState([])
  const [selectedIds, setSelectedIds] = useState(new Set())
  const [route, setRoute] = useState(null)

  const addPin = useCallback((pin) => {
    setPins((prev) => [...prev, { ...pin, id: crypto.randomUUID() }])
  }, [])

  const addPins = useCallback((newPins) => {
    setPins((prev) => [
      ...prev,
      ...newPins.map((p) => ({ ...p, id: crypto.randomUUID() })),
    ])
  }, [])

  const deletePin = useCallback((id) => {
    setPins((prev) => prev.filter((p) => p.id !== id))
    setSelectedIds((prev) => {
      const next = new Set(prev)
      next.delete(id)
      return next
    })
    setRoute(null)
  }, [])

  const clearAll = useCallback(() => {
    setPins([])
    setSelectedIds(new Set())
    setRoute(null)
  }, [])

  const togglePinSelection = useCallback((id) => {
    setSelectedIds((prev) => {
      const next = new Set(prev)
      next.has(id) ? next.delete(id) : next.add(id)
      return next
    })
    setRoute(null)
  }, [])

  return (
    <div style={{ display: 'flex', height: '100vh', width: '100vw' }}>
      <Sidebar
        pins={pins}
        selectedIds={selectedIds}
        onAddPin={addPin}
        onAddPins={addPins}
        onDeletePin={deletePin}
        onClearAll={clearAll}
        onTogglePin={togglePinSelection}
        onRouteChange={setRoute}
      />
      <MapView
        pins={pins}
        route={route}
        onAddPin={addPin}
        onDeletePin={deletePin}
      />
    </div>
  )
}
