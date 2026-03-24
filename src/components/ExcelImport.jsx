import { useState, useRef } from 'react'
import { parseExcel } from '../utils/excelParser.js'
import { geocodeAddress, sleep } from '../utils/geocode.js'
import styles from './ExcelImport.module.css'

export default function ExcelImport({ onAddPins, onDone }) {
  const [status, setStatus] = useState('idle') // idle | parsing | geocoding | done | error
  const [progress, setProgress] = useState({ done: 0, total: 0, failed: [] })
  const [errorMsg, setErrorMsg] = useState('')
  const fileRef = useRef()

  const handleFile = async (e) => {
    const file = e.target.files[0]
    if (!file) return

    setStatus('parsing')
    setProgress({ done: 0, total: 0, failed: [] })

    let rows
    try {
      rows = await parseExcel(file)
    } catch {
      setStatus('error')
      setErrorMsg('Could not parse the Excel file. Check the format.')
      return
    }

    if (!rows.length) {
      setStatus('error')
      setErrorMsg('No valid rows found. Make sure columns are: Name, Address, City, Notes.')
      return
    }

    setStatus('geocoding')
    setProgress({ done: 0, total: rows.length, failed: [] })

    const resolved = []
    const failed = []

    for (let i = 0; i < rows.length; i++) {
      const row = rows[i]
      const coords = await geocodeAddress(row.address, row.city)

      if (coords) {
        resolved.push({ ...row, ...coords })
      } else {
        failed.push(`${row.name || row.address} (${row.city})`)
      }

      setProgress({ done: i + 1, total: rows.length, failed })

      // Nominatim rate limit: max 1 req/sec
      if (i < rows.length - 1) await sleep(1100)
    }

    if (resolved.length) onAddPins(resolved)
    setStatus('done')
    setProgress((p) => ({ ...p, resolved: resolved.length }))
  }

  const reset = () => {
    setStatus('idle')
    setProgress({ done: 0, total: 0, failed: [] })
    setErrorMsg('')
    if (fileRef.current) fileRef.current.value = ''
  }

  return (
    <div className={styles.container}>
      <h4 className={styles.title}>Import from Excel</h4>

      <div className={styles.formatBox}>
        <p className={styles.formatTitle}>Expected columns (no header row needed, but allowed):</p>
        <table className={styles.formatTable}>
          <thead>
            <tr>
              <th>A</th><th>B</th><th>C</th><th>D</th>
            </tr>
          </thead>
          <tbody>
            <tr>
              <td>Name</td><td>Address</td><td>City</td><td>Notes</td>
            </tr>
            <tr className={styles.example}>
              <td>Office</td><td>Kalverstraat 1</td><td>Amsterdam</td><td>HQ</td>
            </tr>
          </tbody>
        </table>
      </div>

      {status === 'idle' && (
        <label className={styles.uploadBtn}>
          Choose .xlsx file
          <input
            ref={fileRef}
            type="file"
            accept=".xlsx,.xls"
            onChange={handleFile}
            style={{ display: 'none' }}
          />
        </label>
      )}

      {status === 'parsing' && (
        <div className={styles.info}>Reading file...</div>
      )}

      {status === 'geocoding' && (
        <div className={styles.progressBox}>
          <div className={styles.progressLabel}>
            Geocoding {progress.done} / {progress.total}
          </div>
          <div className={styles.progressBar}>
            <div
              className={styles.progressFill}
              style={{ width: `${(progress.done / progress.total) * 100}%` }}
            />
          </div>
          <div className={styles.hint}>
            Nominatim rate limit: ~1 req/sec — please wait
          </div>
        </div>
      )}

      {status === 'done' && (
        <div className={styles.done}>
          <div className={styles.success}>
            Added {progress.resolved} pin{progress.resolved !== 1 ? 's' : ''}
          </div>
          {progress.failed.length > 0 && (
            <div className={styles.failedList}>
              <p>Could not geocode ({progress.failed.length}):</p>
              <ul>
                {progress.failed.map((f, i) => <li key={i}>{f}</li>)}
              </ul>
            </div>
          )}
          <div className={styles.doneActions}>
            <button onClick={reset} className={styles.secondaryBtn}>Import more</button>
            <button onClick={onDone} className={styles.primaryBtn}>View pins</button>
          </div>
        </div>
      )}

      {status === 'error' && (
        <div className={styles.error}>
          <p>{errorMsg}</p>
          <button onClick={reset} className={styles.secondaryBtn}>Try again</button>
        </div>
      )}
    </div>
  )
}
