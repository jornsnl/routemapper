import { useState } from 'react'
import styles from './Modal.module.css'

export default function AddPinModal({ onConfirm, onCancel }) {
  const [name, setName] = useState('')
  const [notes, setNotes] = useState('')

  const handleSubmit = (e) => {
    e.preventDefault()
    onConfirm({ name, notes })
  }

  return (
    <div className={styles.overlay}>
      <div className={styles.modal}>
        <h3>New Pin</h3>
        <form onSubmit={handleSubmit}>
          <label>Label</label>
          <input
            autoFocus
            value={name}
            onChange={(e) => setName(e.target.value)}
            placeholder="e.g. Office"
          />
          <label>Notes</label>
          <textarea
            value={notes}
            onChange={(e) => setNotes(e.target.value)}
            placeholder="Optional description..."
            rows={3}
          />
          <div className={styles.actions}>
            <button type="button" onClick={onCancel} className={styles.cancel}>
              Cancel
            </button>
            <button type="submit" className={styles.confirm}>
              Add Pin
            </button>
          </div>
        </form>
      </div>
    </div>
  )
}
