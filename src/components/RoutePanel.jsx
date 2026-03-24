import { useState } from 'react'
import { calculateRoute, formatDuration, formatDistance } from '../utils/routing.js'
import styles from './RoutePanel.module.css'

export default function RoutePanel({ pins, selectedIds, onTogglePin, onRouteChange }) {
  const [status, setStatus] = useState('idle') // idle | loading | done | error
  const [result, setResult] = useState(null)
  const [errorMsg, setErrorMsg] = useState('')

  const selectedPins = pins.filter((p) => selectedIds.has(p.id))

  const handleCalculate = async () => {
    setStatus('loading')
    setResult(null)
    try {
      const route = await calculateRoute(selectedPins)
      setResult(route)
      onRouteChange(route)
      setStatus('done')
    } catch (err) {
      setErrorMsg(err.message)
      setStatus('error')
    }
  }

  const handleClear = () => {
    setStatus('idle')
    setResult(null)
    onRouteChange(null)
  }

  return (
    <div className={styles.container}>
      {/* Pin selection */}
      <div className={styles.section}>
        <div className={styles.sectionTitle}>
          Select stops
          {selectedPins.length > 0 && (
            <span className={styles.badge}>{selectedPins.length} selected</span>
          )}
        </div>

        {pins.length === 0 ? (
          <p className={styles.hint}>Add pins on the map first.</p>
        ) : (
          <ul className={styles.selectList}>
            {pins.map((pin) => {
              const checked = selectedIds.has(pin.id)
              return (
                <li
                  key={pin.id}
                  className={checked ? styles.selectItemActive : styles.selectItem}
                  onClick={() => onTogglePin(pin.id)}
                >
                  <span className={styles.checkbox}>{checked ? '☑' : '☐'}</span>
                  <span className={styles.selectName}>{pin.name}</span>
                  {(pin.address || pin.city) && (
                    <span className={styles.selectAddr}>
                      {pin.address}{pin.city ? `, ${pin.city}` : ''}
                    </span>
                  )}
                </li>
              )
            })}
          </ul>
        )}
      </div>

      {/* Action button */}
      {selectedPins.length >= 2 && status !== 'done' && (
        <button
          className={styles.calcBtn}
          onClick={handleCalculate}
          disabled={status === 'loading'}
        >
          {status === 'loading'
            ? 'Calculating...'
            : selectedPins.length === 2
            ? 'Get Route'
            : `Optimise ${selectedPins.length} stops`}
        </button>
      )}

      {selectedPins.length === 1 && (
        <p className={styles.hint}>Select at least one more stop.</p>
      )}

      {status === 'error' && (
        <div className={styles.error}>
          {errorMsg}
          <button onClick={() => setStatus('idle')} className={styles.retryBtn}>Retry</button>
        </div>
      )}

      {/* Results */}
      {status === 'done' && result && (
        <div className={styles.results}>
          <div className={styles.totalBox}>
            <div className={styles.totalItem}>
              <span className={styles.totalLabel}>Total time</span>
              <span className={styles.totalValue}>{formatDuration(result.totalDuration)}</span>
            </div>
            <div className={styles.totalItem}>
              <span className={styles.totalLabel}>Total distance</span>
              <span className={styles.totalValue}>{formatDistance(result.totalDistance)}</span>
            </div>
          </div>

          {result.orderedPins.length > 2 && (
            <div className={styles.optimisedNote}>
              Stops reordered for fastest route
            </div>
          )}

          <div className={styles.legsTitle}>Route breakdown</div>
          <ol className={styles.legs}>
            {result.orderedPins.map((pin, i) => {
              const leg = result.legs[i] // leg FROM this pin TO next
              return (
                <li key={pin.id} className={styles.legItem}>
                  <div className={styles.legStop}>
                    <span className={styles.legNum}>{i + 1}</span>
                    <span className={styles.legName}>{pin.name}</span>
                  </div>
                  {leg && (
                    <div className={styles.legArrow}>
                      <span className={styles.legLine}>↓</span>
                      <span className={styles.legMeta}>
                        {formatDuration(leg.duration)} · {formatDistance(leg.distance)}
                      </span>
                    </div>
                  )}
                </li>
              )
            })}
          </ol>

          <button onClick={handleClear} className={styles.clearBtn}>
            Clear route
          </button>
        </div>
      )}
    </div>
  )
}
