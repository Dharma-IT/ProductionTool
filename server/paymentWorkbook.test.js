import assert from 'node:assert/strict'
import test from 'node:test'
import * as XLSX from 'xlsx'
import { readPaymentWorkbook } from '../src/services/paymentWorkbook.js'

test('CSV Paid Date stays exactly as exported, including ISO and slash dates', () => {
  const bytes = new TextEncoder().encode('Paid date,Amount,Phone number\n2026-11-30,699,001234567\n11/30/2026,199,009876543\n')
  const workbook = readPaymentWorkbook(bytes)
  const rows = XLSX.utils.sheet_to_json(workbook.Sheets[workbook.SheetNames[0]], { raw: false })
  assert.equal(rows[0]['Paid date'], '2026-11-30')
  assert.equal(rows[1]['Paid date'], '11/30/2026')
  assert.equal(rows[0]['Phone number'], '001234567')
})

test('Excel calendar dates retain their formatted date without creating JS Dates', () => {
  const worksheet = XLSX.utils.aoa_to_sheet([['Paid date', 'Amount'], [46356, 699]])
  worksheet.A2.z = 'mm/dd/yyyy'
  const expected = '11/30/2026'
  const workbook = XLSX.utils.book_new()
  XLSX.utils.book_append_sheet(workbook, worksheet, 'Payments')
  for (const bookType of ['xlsx', 'xls']) {
    const loaded = readPaymentWorkbook(XLSX.write(workbook, { type: 'array', bookType }))
    const sheet = loaded.Sheets.Payments
    assert.equal(sheet.A2.t, 'n')
    assert.equal(XLSX.utils.sheet_to_json(sheet, { raw: false })[0]['Paid date'], expected)
  }
})
