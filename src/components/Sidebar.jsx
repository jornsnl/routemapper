import { useState } from 'react'
import PinList from './PinList.jsx'
import ExcelImport from './ExcelImport.jsx'
import RoutePanel from './RoutePanel.jsx'
import styles from './Sidebar.module.css'

export default function Sidebar({
  pins,
  selectedIds,
  onAddPin,
  onAddPins,
  onDeletePin,
  onClearAll,
  onTogglePin,
  onRouteChange,
}) {
  const [tab, setTab] = useState('pins') // 'pins' | 'route' | 'import'

  return (
    <div className={styles.sidebar}>
      <div className={styles.header}>
        <span className={styles.logo}>RouteMapper</span>
        <span className={styles.count}>{pins.length} pin{pins.length !== 1 ? 's' : ''}</span>
      </div>

      <div className={styles.tabs}>
        <button
          className={tab === 'pins' ? styles.activeTab : styles.tab}
          onClick={() => setTab('pins')}
        >
          Pins
        </button>
        <button
          className={tab === 'route' ? styles.activeTab : styles.tab}
          onClick={() => setTab('route')}
        >
          Route
          {selectedIds.size > 0 && (
            <span className={styles.tabBadge}>{selectedIds.size}</span>
          )}
        </button>
        <button
          className={tab === 'import' ? styles.activeTab : styles.tab}
          onClick={() => setTab('import')}
        >
          Import
        </button>
      </div>

      <div className={styles.content}>
        {tab === 'pins' && (
          <PinList pins={pins} onDeletePin={onDeletePin} onClearAll={onClearAll} />
        )}
        {tab === 'route' && (
          <RoutePanel
            pins={pins}
            selectedIds={selectedIds}
            onTogglePin={onTogglePin}
            onRouteChange={onRouteChange}
          />
        )}
        {tab === 'import' && (
          <ExcelImport onAddPins={onAddPins} onDone={() => setTab('pins')} />
        )}
      </div>

      <div className={styles.footer}>
        {tab === 'route'
          ? 'Select stops → Calculate route'
          : 'Click on the map to place a pin'}
      </div>
    </div>
  )
}
