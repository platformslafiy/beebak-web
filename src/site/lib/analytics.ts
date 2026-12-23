import { SITE } from '../data/config'

/** İzlenen olaylar. Kişisel veri ve ayrıntılı finansal veri GÖNDERİLMEZ; yalnızca olay adı ve kaba etiketler. */
export type AnalyticsEvent =
  | 'hero_calculator_click' | 'calculator_started' | 'calculator_completed' | 'calculator_result_viewed'
  | 'pricing_viewed' | 'package_selected' | 'demo_requested' | 'whatsapp_clicked'
  | 'pilot_application_started' | 'pilot_application_completed' | 'ai_demo_used' | 'market_interest' | 'route_map_interaction'

type Props = Record<string, string | number | boolean>
const CONSENT_KEY = 'beebak-analytics-consent'
declare global { interface Window { dataLayer?: unknown[] } }

export const analyticsEnabled = () => !!SITE.analyticsId
export function getConsent(): 'granted' | 'denied' | null {
  try { return localStorage.getItem(CONSENT_KEY) as 'granted' | 'denied' | null } catch { return null }
}
export function setConsent(v: 'granted' | 'denied') {
  try { localStorage.setItem(CONSENT_KEY, v) } catch { /* özel sekme */ }
  if (v === 'granted') load()
}

let loaded = false
function load() {
  if (loaded || !SITE.analyticsId || typeof document === 'undefined') return
  loaded = true
  window.dataLayer = window.dataLayer ?? []
  const gtag = (...args: unknown[]) => { window.dataLayer!.push(args) }
  gtag('js', new Date())
  gtag('config', SITE.analyticsId, { anonymize_ip: true })
  const s = document.createElement('script')
  s.async = true
  s.src = `https://www.googletagmanager.com/gtag/js?id=${encodeURIComponent(SITE.analyticsId)}`
  document.head.appendChild(s)
}

/** Ölçüm kimliği tanımlı ve kullanıcı izin vermişse olayı gönderir; aksi hâlde hiçbir şey yapmaz. */
export function track(event: AnalyticsEvent, props: Props = {}) {
  if (typeof window === 'undefined') return
  if (import.meta.env.DEV) console.debug('[analytics]', event, props)
  if (!SITE.analyticsId || getConsent() !== 'granted') return
  load()
  window.dataLayer!.push(['event', event, props])
}
export function initAnalytics() { if (getConsent() === 'granted') load() }
