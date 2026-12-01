import test from 'node:test'
import assert from 'node:assert/strict'
import { loadReportsToolOrders } from './reportsToolOrders.js'

test('orders proxy authenticates server-side and verifies response', async () => {
  const original = globalThis.fetch
  const env = { REPORTS_TOOL_URL: 'https://reports.example', REPORTS_TOOL_API_KEY: 'test-secret' }
  try {
    globalThis.fetch = async (url, options) => {
      assert.equal(url.toString(), 'https://reports.example/api/bigin-orders?date=2026-11-30')
      assert.equal(options.headers.Authorization, 'Bearer test-secret')
      return { ok: true, json: async () => ({ source: 'bigin-orders', reportDate: '2026-11-30', rows: [], warnings: [] }) }
    }
    assert.deepEqual((await loadReportsToolOrders('2026-11-30', env)).rows, [])
    globalThis.fetch = async () => ({ ok: false, status: 401, json: async () => ({ message: 'Unauthorized' }) })
    await assert.rejects(loadReportsToolOrders('2026-11-30', env), /Unauthorized/)
    await assert.rejects(loadReportsToolOrders('2026-02-30', env), /valid order date/)
    await assert.rejects(loadReportsToolOrders('2026-11-30', {}), /Configure/)
  } finally { globalThis.fetch = original }
})
