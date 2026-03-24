import * as XLSX from 'xlsx'

/**
 * Parse an Excel file into an array of pin objects.
 *
 * Expected Excel columns (row 1 = header, ignored):
 *   A: name     — label shown on the map pin
 *   B: address  — street + house number  (e.g. "Kalverstraat 1")
 *   C: city     — city name              (e.g. "Amsterdam")
 *   D: notes    — optional popup text
 *
 * Returns array of:
 *   { name: string, address: string, city: string, notes: string }
 */
export function parseExcel(file) {
  return new Promise((resolve, reject) => {
    const reader = new FileReader()

    reader.onload = (e) => {
      try {
        const data = new Uint8Array(e.target.result)
        const workbook = XLSX.read(data, { type: 'array' })
        const sheet = workbook.Sheets[workbook.SheetNames[0]]
        const rows = XLSX.utils.sheet_to_json(sheet, { header: 1 })

        // Skip header row
        const pins = rows
          .slice(1)
          .filter((row) => row[0] || row[1]) // skip empty rows
          .map((row) => ({
            name: String(row[0] ?? '').trim(),
            address: String(row[1] ?? '').trim(),
            city: String(row[2] ?? '').trim(),
            notes: String(row[3] ?? '').trim(),
          }))
          .filter((p) => p.address && p.city)

        resolve(pins)
      } catch (err) {
        reject(err)
      }
    }

    reader.onerror = reject
    reader.readAsArrayBuffer(file)
  })
}
