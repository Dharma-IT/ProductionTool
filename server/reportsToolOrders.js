export async function loadReportsToolOrders(date, env = process.env) {
  if (!/^\d{4}-\d{2}-\d{2}$/.test(date || '') || Number.isNaN(Date.parse(date)) || new Date(date).toISOString().slice(0, 10) !== date) {
    throw new Error('Choose a valid order date.')
  }
  if (!env.REPORTS_TOOL_URL || !env.REPORTS_TOOL_API_KEY) throw new Error('Configure REPORTS_TOOL_URL and REPORTS_TOOL_API_KEY on the ProductionTool backend.')
  const url = new URL('/api/bigin-orders', env.REPORTS_TOOL_URL)
  if (url.protocol !== 'https:' && !(url.protocol === 'http:' && ['localhost', '127.0.0.1'].includes(url.hostname))) throw new Error('REPORTS_TOOL_URL must use HTTPS (or localhost for development).')
  url.searchParams.set('date', date)
  const response = await fetch(url, { headers: { Authorization: `Bearer ${env.REPORTS_TOOL_API_KEY}` }, cache: 'no-store', signal: AbortSignal.timeout(240000) })
  const payload = await response.json().catch(() => null)
  if (!response.ok) throw new Error(payload?.message || `ReportsTool order request failed (${response.status}).`)
  if (payload?.source !== 'bigin-orders' || payload.reportDate !== date || !Array.isArray(payload.rows) || !Array.isArray(payload.warnings)) throw new Error('ReportsTool returned an invalid orders report.')
  return payload
}
