import { PointerEvent, useMemo, useState } from 'react'
import { Bell, ChevronRight, Home, LayoutGrid, MapPinned, Sparkles, Store, Wallet } from 'lucide-react'
import { EXAMPLE, REGIONS } from '../data/config'
import { fmtDec, fmtMoney } from '../lib/calc'
import AiDemo from './AiDemo'

// Tüm veriler tanıtım amaçlı örnek verilerdir; gerçek bir arılığa ait değildir.
type Screen = 'home' | 'hives' | 'ai' | 'earn' | 'rota' | 'market' | 'alerts'
const SCREENS: { id: Screen; label: string }[] = [
  { id: 'home', label: 'Ana Sayfa' }, { id: 'hives', label: 'Kovanlarım' }, { id: 'ai', label: 'BeeBak AI' }, { id: 'earn', label: 'Kazanç Karnem' },
  { id: 'rota', label: 'BeeBak Rota' }, { id: 'market', label: 'BeeBak Market' }, { id: 'alerts', label: 'Bildirimler' },
]
interface Hive { no: number; scale: boolean; warn?: string; temp: number; hum: number; weight?: number }
const HIVES: Hive[] = [
  { no: 3, scale: false, temp: 34.8, hum: 58 }, { no: 7, scale: true, warn: 'Ağırlık düşüşü hızlandı', temp: 34.1, hum: 61, weight: 38.4 },
  { no: 12, scale: false, warn: 'Olağan dışı sıcaklık değişimi', temp: 31.2, hum: 66 }, { no: 18, scale: false, temp: 35.0, hum: 57 },
  { no: 24, scale: true, temp: 34.9, hum: 59, weight: 46.2 }, { no: 31, scale: false, temp: 34.6, hum: 60 }, { no: 45, scale: false, temp: 35.1, hum: 56 },
  { no: 58, scale: true, temp: 34.7, hum: 58, weight: 44.9 }, { no: 76, scale: false, temp: 34.9, hum: 59 }, { no: 91, scale: false, temp: 35.2, hum: 57 },
]
const ALERTS = [
  { id: 'a12', hive: 12, time: 'Bugün 06:40', title: "Kovan 12'de olağan dışı sıcaklık değişimi tespit edildi.", detail: 'Kovan içi sıcaklık gece boyunca kendi ortalamasının yaklaşık 3 °C altına indi.', advice: 'Kontrol etmeni öneriyoruz. Yavru alanını ve koloni gücünü gözle kontrol et. Kesin bir teşhis değildir.' },
  { id: 'a7', hive: 7, time: 'Dün 19:15', title: '7 numaralı kovanda ağırlık düşüşü hızlandı.', detail: 'Tartı son üç günde toplam 1,4 kg azalma ölçtü; diğer tartılı kovanlarda artış sürüyor.', advice: 'Yem stokunu ve koloni durumunu kontrol et.' },
  { id: 'pil', hive: 45, time: '2 gün önce', title: 'Kovan 45 sensöründe pil seviyesi azalıyor.', detail: 'Pil seviyesi %18. Ölçümler şimdilik normal şekilde geliyor.', advice: 'Bir sonraki arılık ziyaretinde pili değiştirmeyi planla.' },
]
type Metric = 'temp' | 'hum' | 'weight'
type Range = '24s' | '7g' | '30g'
const METRIC: Record<Metric, { label: string; unit: string; d: number }> = { temp: { label: 'Sıcaklık', unit: '°C', d: 1 }, hum: { label: 'Nem', unit: '%', d: 0 }, weight: { label: 'Ağırlık', unit: 'kg', d: 1 } }
const RANGE: Record<Range, { label: string; n: number; step: string }> = { '24s': { label: '24 saat', n: 24, step: 'saat' }, '7g': { label: '7 gün', n: 28, step: '6 saat' }, '30g': { label: '30 gün', n: 30, step: 'gün' } }

/** Rastgele sayı kullanmadan, kovana göre değişen tekrarlanabilir örnek seri üretir. */
function series(h: Hive, metric: Metric, range: Range): number[] {
  const n = RANGE[range].n
  const base = metric === 'temp' ? h.temp : metric === 'hum' ? h.hum : h.weight ?? 40
  const amp = metric === 'temp' ? 0.5 : metric === 'hum' ? 3 : 0.25
  return Array.from({ length: n }, (_, i) => {
    const t = i / (n - 1)
    const wave = Math.sin((i + h.no) * 0.9) * amp + Math.sin((i * 0.37 + h.no) * 1.7) * amp * 0.5
    // Seri, kovanın bugünkü değerinde biter (t = 1).
    let trend = 0
    if (metric === 'weight') trend = h.no === 7 ? (t < 0.6 ? 1.4 - (0.6 - t) : (1.4 * (1 - t)) / 0.4) : -(range === '30g' ? 6 : range === '7g' ? 1.6 : 0.3) * (1 - t)
    if (metric === 'temp' && h.no === 12) trend = t > 0.7 ? (3.3 * (1 - t)) / 0.3 : 3.3
    return Math.round((base + wave * (i === n - 1 ? 0 : 1) + trend) * 10) / 10
  })
}

function Chart({ data, unit, d }: { data: number[]; unit: string; d: number }) {
  const [at, setAt] = useState(data.length - 1)
  const i = Math.min(at, data.length - 1)
  const min = Math.min(...data), max = Math.max(...data), span = max - min || 1
  const W = 280, H = 110, P = 8
  const x = (k: number) => P + (k / (data.length - 1)) * (W - 2 * P)
  const y = (v: number) => P + (1 - (v - min) / span) * (H - 2 * P)
  const pts = data.map((v, k) => `${x(k).toFixed(1)},${y(v).toFixed(1)}`).join(' ')
  const move = (e: PointerEvent<SVGSVGElement>) => {
    const r = e.currentTarget.getBoundingClientRect()
    setAt(Math.max(0, Math.min(data.length - 1, Math.round(((e.clientX - r.left) / r.width) * (data.length - 1)))))
  }
  return (
    <div>
      <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: 13, color: 'var(--text-2)' }}>
        <span>En düşük {fmtDec(min, d)} · en yüksek {fmtDec(max, d)}</span>
        <b style={{ color: 'var(--forest)' }}>{fmtDec(data[i], d)} {unit}</b>
      </div>
      <svg viewBox={`0 0 ${W} ${H}`} style={{ width: '100%', height: 'auto', touchAction: 'pan-y', cursor: 'crosshair' }} onPointerMove={move} onPointerDown={move}
        role="img" aria-label={`Grafik: en düşük ${fmtDec(min, d)} ${unit}, en yüksek ${fmtDec(max, d)} ${unit}, son değer ${fmtDec(data[data.length - 1], d)} ${unit}`}>
        <line x1={P} x2={W - P} y1={H - P} y2={H - P} stroke="#dde6e0" />
        <polyline points={pts} fill="none" stroke="#087862" strokeWidth={2.5} strokeLinejoin="round" strokeLinecap="round" />
        <line x1={x(i)} x2={x(i)} y1={P} y2={H - P} stroke="#f5ae20" strokeDasharray="3 3" />
        <circle cx={x(i)} cy={y(data[i])} r={5} fill="#ffc553" stroke="#103c34" strokeWidth={2} />
      </svg>
    </div>
  )
}

function HiveDetail({ hive, back }: { hive: Hive; back: () => void }) {
  const [metric, setMetric] = useState<Metric>(hive.scale && hive.no === 7 ? 'weight' : 'temp')
  const [range, setRange] = useState<Range>('7g')
  const data = useMemo(() => series(hive, metric, range), [hive, metric, range])
  const metrics = (Object.keys(METRIC) as Metric[]).filter((m) => m !== 'weight' || hive.scale)
  return (
    <>
      <button type="button" className="ph-back" onClick={back}>‹ Kovanlarım</button>
      <h3>Kovan {hive.no}</h3>
      {hive.warn && <div className="ph-card" style={{ borderLeft: '4px solid var(--honey-warm)' }}><b>Kontrol önerisi</b><p style={{ margin: 0 }}>{hive.warn}</p></div>}
      <div className="ph-seg" role="group" aria-label="Ölçüm">{metrics.map((m) => <button type="button" key={m} aria-pressed={metric === m} onClick={() => setMetric(m)}>{METRIC[m].label}</button>)}</div>
      <div className="ph-seg" role="group" aria-label="Zaman aralığı">{(Object.keys(RANGE) as Range[]).map((r) => <button type="button" key={r} aria-pressed={range === r} onClick={() => setRange(r)}>{RANGE[r].label}</button>)}</div>
      <div className="ph-card"><Chart data={data} unit={METRIC[metric].unit} d={METRIC[metric].d} /></div>
      <p>{hive.scale ? 'Bu kovanda sensör ve tartı var.' : 'Bu kovanda sensör var, tartı yok.'} Grafiğe dokunarak değerleri görebilirsin.</p>
    </>
  )
}

export default function PhoneDemo() {
  const [screen, setScreen] = useState<Screen>('home')
  const [hive, setHive] = useState<Hive | null>(null)
  const [alert, setAlert] = useState<string | null>(null)
  const [market, setMarket] = useState(true)
  const [region, setRegion] = useState(REGIONS[2])
  const go = (s: Screen) => { setScreen(s); setHive(null); setAlert(null) }
  const e = market ? EXAMPLE : { ...EXAMPLE, premium: 0, netEconomic: EXAMPLE.withoutMarket.netEconomic }
  const tabs: { id: Screen; label: string; icon: JSX.Element }[] = [
    { id: 'home', label: 'Ana Sayfa', icon: <Home size={20} aria-hidden /> }, { id: 'hives', label: 'Kovanlar', icon: <LayoutGrid size={20} aria-hidden /> },
    { id: 'ai', label: 'AI', icon: <Sparkles size={20} aria-hidden /> }, { id: 'earn', label: 'Kazanç', icon: <Wallet size={20} aria-hidden /> },
    { id: 'rota', label: 'Rota', icon: <MapPinned size={20} aria-hidden /> },
  ]
  const openAlert = ALERTS.find((a) => a.id === alert)

  return (
    <div className="phone-sec">
      <div>
        <span className="eyebrow">Mobil uygulama</span>
        <h2>Arılığın cebinde.</h2>
        <p className="lead" style={{ marginTop: 16 }}>Uygulamayı dene: sekmelere dokun, bir kovan seç, grafiğin zaman aralığını değiştir. Ekrandaki bütün bilgiler örnek veridir.</p>
        <div className="screen-list" role="group" aria-label="Uygulama ekranları">
          {SCREENS.map((s) => <button type="button" key={s.id} aria-pressed={screen === s.id} onClick={() => go(s.id)}>{s.label}</button>)}
        </div>
      </div>

      <div className="phone" role="region" aria-label="BeeBak mobil uygulama tanıtımı (örnek veri)">
        <div className="phone-screen">
          <span className="ph-demo">ÖRNEK VERİ</span>
          <div className="ph-top">
            <img src="/img/logo.webp" alt="BeeBak" width={89} height={24} loading="lazy" />
            <span style={{ display: 'flex', gap: 4 }}>
              <button type="button" onClick={() => go('market')} aria-label="BeeBak Market" style={{ border: 0, background: 'none', padding: 8, cursor: 'pointer', color: 'var(--forest)' }}><Store size={22} aria-hidden /></button>
              <button type="button" onClick={() => go('alerts')} aria-label="Bildirimler (3)" style={{ border: 0, background: 'none', padding: 8, cursor: 'pointer', color: 'var(--forest)', position: 'relative' }}>
                <Bell size={22} aria-hidden /><span style={{ position: 'absolute', top: 4, right: 3, background: 'var(--honey-warm)', color: 'var(--forest)', fontSize: 10, fontWeight: 800, borderRadius: 8, padding: '0 4px' }}>3</span>
              </button>
            </span>
          </div>

          <div className="ph-body">
            {screen === 'home' && (
              <>
                <h3>Günaydın Mehmet Bey</h3>
                <div className="ph-grid">
                  <div className="ph-stat"><span>Arılığım</span><b>200</b> <small>kovan</small></div>
                  <div className="ph-stat"><span>Sensörlü kovan</span><b>10</b></div>
                  <div className="ph-stat"><span>Normal</span><b>8</b></div>
                  <div className="ph-stat"><span>Kontrol önerisi</span><b style={{ color: '#b96a00' }}>2</b></div>
                </div>
                <div className="ph-card ai">
                  <b>BUGÜNKÜ AI ÖNERİSİ</b>
                  <p style={{ margin: '6px 0 10px' }}>İki kovanını kontrol etmeni öneriyorum. Diğer izlenen kovanlarında olağan dışı bir durum görünmüyor.</p>
                  <button type="button" className="ph-row" onClick={() => go('alerts')} style={{ margin: 0 }}><span className="grow"><b>Ayrıntıları gör</b></span><ChevronRight size={18} aria-hidden /></button>
                </div>
                <button type="button" className="ph-row" onClick={() => go('earn')}><Wallet size={20} aria-hidden /><span className="grow"><b>Kazanç Karnem</b><small>Örnek yıllık tahmin: {fmtMoney(EXAMPLE.netEconomic)}</small></span><ChevronRight size={18} aria-hidden /></button>
                <button type="button" className="ph-row" onClick={() => go('market')}><Store size={20} aria-hidden /><span className="grow"><b>BeeBak Market</b><small>Yakında</small></span><ChevronRight size={18} aria-hidden /></button>
              </>
            )}

            {screen === 'hives' && (hive ? <HiveDetail key={hive.no} hive={hive} back={() => setHive(null)} /> : (
              <>
                <h3>Kovanlarım</h3>
                <p>200 kovandan 10'unda sensör var. Tek tek uyarılar yalnızca bu kovanlar için gelir.</p>
                {HIVES.map((h) => (
                  <button type="button" key={h.no} className="ph-row" onClick={() => setHive(h)}>
                    <span className={'st' + (h.warn ? ' warn' : '')} aria-hidden />
                    <span className="grow"><b>Kovan {h.no}</b><small>{h.warn ?? 'Normal'}{h.scale ? ' · tartılı' : ''}</small></span>
                    <span>{fmtDec(h.temp, 1)} °C</span><ChevronRight size={18} aria-hidden />
                  </button>
                ))}
              </>
            ))}

            {screen === 'ai' && <AiDemo compact />}

            {screen === 'earn' && (
              <>
                <h3>Kazanç Karnem</h3>
                <p>200 kovan, 1 yıl, BeeBak Pro. Örnek senaryodur; gerçek sonuç değildir.</p>
                <div className="ph-seg" role="group" aria-label="Market katkısı">
                  <button type="button" aria-pressed={market} onClick={() => setMarket(true)}>Market dahil</button>
                  <button type="button" aria-pressed={!market} onClick={() => setMarket(false)}>Market hariç</button>
                </div>
                <div className="ph-card">
                  <div className="ph-led"><span>Ek bal geliri</span><b>{fmtMoney(e.extraHoney)}</b></div>
                  <div className="ph-led"><span>Önlenen koloni kaybı</span><b>{fmtMoney(e.preventedLoss)}</b></div>
                  <div className="ph-led"><span>Yem tasarrufu</span><b>{fmtMoney(e.feed)}</b></div>
                  <div className="ph-led"><span>Kazanılan çalışma süresi ({e.laborHours} saat)</span><b>{fmtMoney(e.labor)}</b></div>
                  <div className="ph-led"><span>Daha iyi satış fiyatı katkısı</span><b>{fmtMoney(e.premium)}</b></div>
                  <div className="ph-led"><span>BeeBak abonelik bedeli</span><b style={{ color: 'var(--danger)' }}>−{fmtMoney(e.fee)}</b></div>
                  <div className="ph-led" style={{ borderBottom: 0, fontSize: 16, fontWeight: 800 }}><span>Tahmini net kazanç</span><b>{fmtMoney(e.netEconomic)}</b></div>
                </div>
              </>
            )}

            {screen === 'rota' && (
              <>
                <h3>BeeBak Rota</h3>
                <p>Temsili bölgesel veriler. Canlı veri değildir.</p>
                <div className="ph-card"><b style={{ color: 'var(--forest)' }}>{region.name}</b><p style={{ margin: '4px 0 0' }}>{region.insight}</p></div>
                {REGIONS.map((r) => (
                  <button type="button" key={r.id} className="ph-row" aria-pressed={region.id === r.id} onClick={() => setRegion(r)}>
                    <span className={'st' + (r.flow === 'Yüksek' ? '' : ' warn')} style={r.flow === 'Düşük' ? { background: '#b9c6c0' } : undefined} aria-hidden />
                    <span className="grow"><b>{r.name}</b><small>{r.bloom}</small></span><span>{r.flow}</span>
                  </button>
                ))}
              </>
            )}

            {screen === 'market' && (
              <>
                <h3>BeeBak Market <span className="tag honey">Yakında</span></h3>
                <p>Örnek dijital bal pasaportu. Alıcı, kavanozdaki QR kodu okutunca bu kaydı görür.</p>
                <div className="ph-card">
                  <div className="ph-led"><span>Üretici</span><b>Örnek Arıcılık İşletmesi</b></div>
                  <div className="ph-led"><span>Bölge</span><b>Safranbolu, Karabük</b></div>
                  <div className="ph-led"><span>Bal türü</span><b>Çiçek Balı</b></div>
                  <div className="ph-led"><span>Hasat dönemi</span><b>Ağustos</b></div>
                  <div className="ph-led" style={{ borderBottom: 0 }}><span>Üretim kaydı</span><b>Mevcut</b></div>
                </div>
                <p>Bu kayıt bir sertifika veya laboratuvar onayı değildir; üreticinin BeeBak'ta tuttuğu üretim kayıtlarını gösterir.</p>
              </>
            )}

            {screen === 'alerts' && (openAlert ? (
              <>
                <button type="button" className="ph-back" onClick={() => setAlert(null)}>‹ Bildirimler</button>
                <h3>Kovan {openAlert.hive}</h3>
                <div className="ph-card"><small style={{ color: 'var(--text-2)' }}>{openAlert.time}</small><p style={{ margin: '4px 0 0', color: 'var(--text)' }}><b>{openAlert.title}</b></p><p style={{ margin: '6px 0 0' }}>{openAlert.detail}</p></div>
                <div className="ph-card ai"><b>BEEBAK AI ÖNERİSİ</b><p style={{ margin: '6px 0 0' }}>{openAlert.advice}</p></div>
                <button type="button" className="ph-row" onClick={() => { const h = HIVES.find((x) => x.no === openAlert.hive)!; setScreen('hives'); setAlert(null); setHive(h) }}><span className="grow"><b>Kovan {openAlert.hive} grafiğini aç</b></span><ChevronRight size={18} aria-hidden /></button>
              </>
            ) : (
              <>
                <h3>Bildirimler</h3>
                {ALERTS.map((a) => (
                  <button type="button" key={a.id} className="ph-row" onClick={() => setAlert(a.id)}>
                    <span className="st warn" aria-hidden /><span className="grow"><b>{a.title}</b><small>{a.time}</small></span><ChevronRight size={18} aria-hidden />
                  </button>
                ))}
              </>
            ))}
          </div>

          <div className="ph-tabs" role="group" aria-label="Uygulama sekmeleri">
            {tabs.map((t) => <button type="button" key={t.id} aria-current={screen === t.id ? 'page' : undefined} onClick={() => go(t.id)}>{t.icon}{t.label}</button>)}
          </div>
        </div>
      </div>
    </div>
  )
}
