export async function loadReportsToolOrders(date) {
  const configured = import.meta.env.VITE_ORDERS_API_URL
    ?? import.meta.env.VITE_HUBSPOT_ORDERS_URL
    ?? import.meta.env.VITE_HUBSPOT_CALL_REPORT_URL
    ?? window.location.origin
  const url = new URL('/api/reports-tool/orders', new URL(configured, window.location.origin))
  url.searchParams.set('date', date)
  const response = await fetch(url, { cache: 'no-store' })
  const payload = await response.json().catch(() => ({}))
  if (!response.ok) throw new Error(payload.message || `Unable to load Bigin orders (${response.status}).`)
  return payload
}
