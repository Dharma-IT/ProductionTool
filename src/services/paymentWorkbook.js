import * as XLSX from 'xlsx'

export function readPaymentWorkbook(bytes) {
  // CSV dates are text, not instants. Preserve them verbatim; keep Excel
  // dates as serial numbers so sheet_to_json can use their cell formatting.
  return XLSX.read(bytes, { type: 'array', codepage: 65001, raw: true, cellDates: false })
}
