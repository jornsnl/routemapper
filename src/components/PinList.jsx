import styles from './PinList.module.css'

export default function PinList({ pins, onDeletePin, onClearAll }) {
  if (!pins.length) {
    return (
      <div className={styles.empty}>
        No pins yet.<br />Click on the map to add one.
      </div>
    )
  }

  return (
    <div>
      <div className={styles.listHeader}>
        <span>{pins.length} location{pins.length !== 1 ? 's' : ''}</span>
        <button onClick={onClearAll} className={styles.clearAll}>
          Clear all
        </button>
      </div>
      <ul className={styles.list}>
        {pins.map((pin) => (
          <li key={pin.id} className={styles.item}>
            <div className={styles.pinIcon}>📍</div>
            <div className={styles.info}>
              <span className={styles.name}>{pin.name}</span>
              {(pin.address || pin.city) && (
                <span className={styles.address}>
                  {pin.address}{pin.city ? `, ${pin.city}` : ''}
                </span>
              )}
              {pin.notes && <span className={styles.notes}>{pin.notes}</span>}
              <span className={styles.coords}>
                {pin.lat.toFixed(4)}, {pin.lng.toFixed(4)}
              </span>
            </div>
            <button onClick={() => onDeletePin(pin.id)} className={styles.delete} title="Delete">
              ×
            </button>
          </li>
        ))}
      </ul>
    </div>
  )
}
