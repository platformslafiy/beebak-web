import { KeyboardEvent, useState } from 'react'
import { REGIONS, Region } from '../data/config'
import { track } from '../lib/analytics'

// Sadeleştirilmiş Türkiye dış hattı (boylam, enlem). Yalnızca görsel amaçlıdır; ücretli harita servisi kullanılmaz.
const OUTLINE: [number, number][] = [
  [26.04, 40.74], [26.36, 41.71], [27.0, 42.0], [28.03, 41.98], [28.25, 41.5], [29.1, 41.24], [29.9, 41.14], [31.0, 41.09], [31.4, 41.3],
  [32.3, 41.73], [33.3, 42.01], [34.3, 41.95], [35.15, 42.03], [35.2, 41.7], [36.1, 41.72], [36.4, 41.27], [37.3, 41.1], [38.4, 40.93],
  [39.7, 41.0], [40.5, 41.03], [41.5, 41.52], [42.5, 41.44], [43.45, 41.1], [43.75, 40.7], [43.65, 40.1], [44.8, 39.7], [44.4, 39.4],
  [44.05, 39.0], [44.3, 38.4], [44.5, 37.8], [44.8, 37.17], [44.1, 37.3], [42.36, 37.1], [41.2, 37.07], [40.0, 36.8], [38.7, 36.7],
  [37.5, 36.65], [36.7, 36.83], [36.65, 36.2], [36.15, 35.82], [35.92, 36.0], [36.2, 36.6], [35.6, 36.58], [34.6, 36.78], [33.9, 36.3],
  [32.8, 36.02], [32.0, 36.53], [30.7, 36.85], [30.55, 36.3], [30.2, 36.3], [29.6, 36.15], [29.1, 36.65], [28.25, 36.82], [27.4, 36.68],
  [28.0, 37.02], [27.25, 37.05], [27.2, 37.6], [27.0, 37.95], [26.3, 38.28], [26.75, 38.65], [27.05, 38.9], [26.7, 39.3], [26.07, 39.47],
  [26.17, 39.98], [27.3, 40.4], [28.0, 40.38], [29.0, 40.42], [29.9, 40.72], [29.05, 41.02], [28.0, 41.03], [27.5, 40.97], [27.0, 40.65],
  [26.25, 40.1], [26.6, 40.6],
]
const W = 800, H = 356, K = 40
const px = (lon: number) => Math.round((lon - 25.3) * K * 10) / 10
const py = (lat: number) => Math.round((42.4 - lat) * K * 1.287 * 10) / 10
const PATH = OUTLINE.map(([lon, lat], i) => `${i ? 'L' : 'M'}${px(lon)} ${py(lat)}`).join(' ') + ' Z'
// Etiketlerin üst üste binmemesi için konum ayarı
const LABEL: Record<string, { dx: number; dy: number; anchor: 'start' | 'end' | 'middle' }> = {
  mugla: { dx: 12, dy: 18, anchor: 'start' }, aydin: { dx: 12, dy: -8, anchor: 'start' }, karabuk: { dx: 0, dy: 26, anchor: 'middle' },
  ordu: { dx: 0, dy: 26, anchor: 'middle' }, erzurum: { dx: 0, dy: 26, anchor: 'middle' }, artvin: { dx: -12, dy: -10, anchor: 'end' },
  antalya: { dx: 12, dy: -8, anchor: 'start' }, adana: { dx: 12, dy: -8, anchor: 'start' },
}

export default function RouteMap({ initial = 'karabuk' }: { initial?: string }) {
  const [sel, setSel] = useState<Region>(REGIONS.find((r) => r.id === initial) ?? REGIONS[0])
  const pick = (r: Region) => { setSel(r); track('route_map_interaction', { region: r.id }) }
  const onKey = (e: KeyboardEvent, r: Region) => { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); pick(r) } }

  return (
    <div className="rota">
      <div>
        <div className="map-box">
          <span className="tag honey map-note">Temsili bölgesel veriler</span>
          <svg viewBox={`0 0 ${W} ${H}`} role="group" aria-label="Türkiye haritası: örnek bölgeler">
            <path className="land" d={PATH} />
            {REGIONS.map((r) => {
              const l = LABEL[r.id]
              return (
                <g key={r.id} className={'map-pin' + (sel.id === r.id ? ' on' : '')} transform={`translate(${px(r.lon)} ${py(r.lat)})`}
                  role="button" tabIndex={0} aria-pressed={sel.id === r.id} aria-label={`${r.name}: bal akışı ${r.flow.toLowerCase()}`} onClick={() => pick(r)} onKeyDown={(e) => onKey(e, r)}>
                  <circle className="hit" r={26} />
                  <circle className="dot" r={sel.id === r.id ? 11 : 9} />
                  <text x={l.dx} y={l.dy} textAnchor={l.anchor}>{r.name}</text>
                </g>
              )
            })}
          </svg>
        </div>
        <div className="region-chips" role="group" aria-label="Bölge seç">
          {REGIONS.map((r) => <button key={r.id} type="button" className="chip" aria-pressed={sel.id === r.id} onClick={() => pick(r)}>{r.name}</button>)}
        </div>
      </div>
      <div className="region-card" aria-live="polite">
        <span className="tag honey">Örnek veri · canlı değildir</span>
        <h3 style={{ marginTop: 10 }}>{sel.name}</h3>
        <dl>
          <div><dt>Bal akışı</dt><dd>{sel.flow}</dd></div>
          <div><dt>Çiçeklenme durumu</dt><dd>{sel.bloom}</dd></div>
          <div><dt>Hava koşulları</dt><dd>{sel.weather}</dd></div>
          <div><dt>Ortalama kovan ağırlığı değişimi</dt><dd>{sel.weightChange}</dd></div>
          <div><dt>Nektar potansiyeli</dt><dd>{sel.nectar}</dd></div>
          <div><dt>Tahmini üretim fırsatı</dt><dd>{sel.opportunity}</dd></div>
        </dl>
        <p className="insight">{sel.insight}</p>
      </div>
    </div>
  )
}
