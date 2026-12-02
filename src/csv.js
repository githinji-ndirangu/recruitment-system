// CSV export used by the reports page in both modes. The file is generated in
// the browser, so no dependency and no round trip. Excel and LibreOffice treat
// a leading =, +, - or @ as a formula, so text cells are neutralised with a
// leading apostrophe. Real numbers are left alone: a numeric cell cannot carry
// a formula, and quoting a negative number would turn it into text.

const RISKY = /^[=+\-@\t\r]/

export function csvCell(value) {
  if (value === null || value === undefined) return '""'

  const isNumber = typeof value === 'number' && Number.isFinite(value)
  const raw = String(value)
  const safe = !isNumber && RISKY.test(raw) ? `'${raw}` : raw

  return `"${safe.replace(/"/g, '""')}"`
}

export function downloadCsv(filename, header, rows) {
  const lines = [header.map(csvCell).join(','), ...rows.map((row) => row.map(csvCell).join(','))]
  const blob = new Blob(['\uFEFF' + lines.join('\r\n')], {type: 'text/csv;charset=utf-8;'})
  const url = URL.createObjectURL(blob)
  const anchor = document.createElement('a')

  anchor.href = url
  anchor.download = filename
  document.body.appendChild(anchor)
  anchor.click()
  anchor.remove()

  setTimeout(() => URL.revokeObjectURL(url), 1000)
}

export function csvFilename(name) {
  const slug = String(name || 'report').toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '')

  return `${slug || 'report'}-${new Date().toISOString().slice(0, 10)}.csv`
}
