import { useEffect, useId, useMemo, useRef, useState } from 'react'
import { Link } from 'react-router-dom'
import { Assumptions, CALC_DEFAULTS, PACKAGES, PackageId, SCENARIOS, ScenarioId, SITE, pkgById, pkgForHives } from '../data/config'
import { track } from '../lib/analytics'
import { calculate, fmtDec, fmtInt, fmtMoney, fmtMultiple } from '../lib/calc'

/** Hesap sonucunu talep formuna taşır (yalnızca tarayıcı oturumunda tutulur). */
export interface LeadPrefill { hives: number; packageId: PackageId; summary: string }
const PREFILL_KEY = 'beebak-lead-prefill'
export function savePrefill(p: LeadPrefill) { try { sessionStorage.setItem(PREFILL_KEY, JSON.stringify(p)) } catch { /* yok say */ } }
export function readPrefill(): LeadPrefill | null {
  try { const raw = sessionStorage.getItem(PREFILL_KEY); return raw ? (JSON.parse(raw) as LeadPrefill) : null } catch { return null }
}

interface NumProps { label: string; value: number; onChange: (v: number) => void; min: number; max: number; step: number; unit: string; hint?: string; slider?: boolean; decimals?: number }
function NumField({ label, value, onChange, min, max, step, unit, hint, slider = true, decimals = 0 }: NumProps) {
  const id = useId()
  const shown = Number.isFinite(value) ? Number(value.toFixed(decimals)) : 0
  const [text, setText] = useState(String(shown))
  useEffect(() => { setText((t) => (Number(t.replace(',', '.')) === shown ? t : String(shown))) }, [shown])
  const commit = (raw: string) => {
    setText(raw)
    const v = Number(raw.replace(',', '.'))
    if (raw.trim() !== '' && Number.isFinite(v)) onChange(Math.min(max, Math.max(min, v)))
  }
  return (
    <div className="cfield">
      <div className="top">
        <label htmlFor={id}>{label}</label>
        <div className="box">
          <input id={id} inputMode="decimal" value={text} onChange={(e) => commit(e.target.value)} onBlur={() => setText(String(shown))} aria-describedby={hint ? id + 'h' : undefined} />
          <span>{unit}</span>
        </div>
      </div>
      {slider && <input type="range" min={min} max={max} step={step} value={Math.min(max, Math.max(min, shown))} onChange={(e) => onChange(Number(e.target.value))} aria-label={label} tabIndex={-1} />}
      {hint && <small id={id + 'h'}>{hint}</small>}
    </div>
  )
}

export default function Calculator() {
  const [hives, setHives] = useState(CALC_DEFAULTS.hives)
  const [yieldPerHive, setYield] = useState(CALC_DEFAULTS.yieldPerHive)
  const [priceUsd, setPriceUsd] = useState(CALC_DEFAULTS.pricePerKg)
  const [lossPct, setLossPct] = useState(CALC_DEFAULTS.lossPct)
  const [pkgId, setPkgId] = useState<PackageId>(CALC_DEFAULTS.packageId)
  const [pkgTouched, setPkgTouched] = useState(false)
  const [scenario, setScenario] = useState<ScenarioId>('EXPECTED')
  const [a, setA] = useState<Assumptions>(SCENARIOS.EXPECTED.a)
  const [includeMarket, setIncludeMarket] = useState(CALC_DEFAULTS.includeMarket)
  const [currency, setCurrency] = useState<'USD' | 'TRY'>('USD')
  const [rate, setRate] = useState<number>(SITE.usdTry ?? 0)
  const started = useRef(false)
  const touch = () => { if (!started.current) { started.current = true; track('calculator_started') } }

  const tryOk = currency === 'TRY' && rate > 0
  const cur = tryOk ? 'TRY' : 'USD'
  const k = tryOk ? rate : 1 // para girişleri seçili para biriminde gösterilir, içeride USD tutulur
  const unit = tryOk ? 'TL' : '$'
  const pkg = pkgById(pkgId)

  const input = { hives, yieldPerHive, pricePerKg: priceUsd, lossPct, fee: pkg.priceYear, a }
  const r = useMemo(() => calculate({ ...input, includeMarket }), [hives, yieldPerHive, priceUsd, lossPct, pkg.priceYear, a, includeMarket]) // eslint-disable-line react-hooks/exhaustive-deps
  const rWith = useMemo(() => calculate({ ...input, includeMarket: true }), [hives, yieldPerHive, priceUsd, lossPct, pkg.priceYear, a]) // eslint-disable-line react-hooks/exhaustive-deps
  const rWithout = useMemo(() => calculate({ ...input, includeMarket: false }), [hives, yieldPerHive, priceUsd, lossPct, pkg.priceYear, a]) // eslint-disable-line react-hooks/exhaustive-deps
  const m = (usd: number) => fmtMoney(usd, cur, k)

  useEffect(() => {
    if (!started.current) return
    const t = setTimeout(() => track('calculator_result_viewed', { package: pkgId, scenario, market: includeMarket }), 1500)
    return () => clearTimeout(t)
  }, [r.netEconomic, pkgId, scenario, includeMarket])

  const setHivesAuto = (v: number) => { touch(); setHives(v); if (!pkgTouched) setPkgId(pkgForHives(v)) }
  const pickScenario = (s: ScenarioId) => { touch(); setScenario(s); setA(SCENARIOS[s].a) }
  const setAssumption = <K extends keyof Assumptions>(key: K, v: number) => { touch(); setA((p) => ({ ...p, [key]: v })) }
  const recommended = pkgForHives(hives)

  const onContact = () => {
    track('calculator_completed', { package: pkgId, scenario })
    savePrefill({
      hives, packageId: pkgId,
      summary: `Hesaplayıcı (${SCENARIOS[scenario].label}${includeMarket ? ', Market dahil' : ', Market hariç'}): ${hives} kovan, kovan başına ${fmtDec(yieldPerHive, 1)} kg, ${pkg.name}. Tahmini net ekonomik kazanç ${fmtMoney(r.netEconomic)}, net nakit ${fmtMoney(r.netCash)}.`,
    })
  }

  return (
    <div className="calc">
      <div className="calc-in">
        <div className="seg" role="group" aria-label="Para birimi">
          <button aria-pressed={currency === 'USD'} onClick={() => setCurrency('USD')}>Dolar ($)</button>
          <button aria-pressed={currency === 'TRY'} onClick={() => setCurrency('TRY')}>Türk lirası (TL)</button>
        </div>
        {currency === 'TRY' && (
          <NumField label="Dolar kuru (1 $ kaç TL?)" value={rate} onChange={setRate} min={0} max={1000} step={0.5} unit="TL" slider={false} decimals={2}
            hint={SITE.usdTry ? `Varsayılan kur ${fmtDec(SITE.usdTry, 2)} TL${SITE.usdTryDate ? ` (${SITE.usdTryDate} tarihli)` : ''}. Güncel kuru kendin yazabilirsin.` : 'Güncel kuru sen gir. Kur girilene kadar sonuçlar dolar olarak gösterilir.'} />
        )}

        <NumField label="Kovan sayısı" value={hives} onChange={setHivesAuto} min={0} max={2000} step={5} unit="kovan" />
        <NumField label="Kovan başına yıllık bal" value={yieldPerHive} onChange={(v) => { touch(); setYield(v) }} min={0} max={80} step={1} unit="kg" decimals={1} />
        <NumField label="Balın kilogram satış fiyatı" value={priceUsd * k} onChange={(v) => { touch(); setPriceUsd(v / k) }} min={0} max={40 * k} step={tryOk ? 5 : 0.25} unit={unit} decimals={2} />
        <NumField label="Yıllık koloni kaybı" value={lossPct} onChange={(v) => { touch(); setLossPct(v) }} min={0} max={60} step={1} unit="%" hint={`Yaklaşık ${fmtInt(hives * lossPct / 100)} koloni`} />

        <div className="cfield">
          <label htmlFor="calc-pkg">Seçilen paket</label>
          <select id="calc-pkg" value={pkgId} onChange={(e) => { touch(); setPkgTouched(true); setPkgId(e.target.value as PackageId); track('package_selected', { package: e.target.value, place: 'calculator' }) }}
            style={{ width: '100%', marginTop: 6, border: '2px solid var(--line)', borderRadius: 10, padding: '12px 14px', minHeight: 52, background: '#fff', fontWeight: 700 }}>
            {PACKAGES.map((p) => <option key={p.id} value={p.id}>{p.name} · yıllık {fmtMoney(p.priceYear)} · {p.audience}</option>)}
          </select>
          {recommended !== pkgId && <small style={{ marginTop: 6 }}>{fmtInt(hives)} kovan için önerilen paket: {pkgById(recommended).name}.</small>}
        </div>

        <div className="cfield">
          <label id="sc-l">Senaryo</label>
          <div className="seg" role="group" aria-labelledby="sc-l" style={{ marginTop: 6 }}>
            {(Object.keys(SCENARIOS) as ScenarioId[]).map((s) => <button key={s} aria-pressed={scenario === s} onClick={() => pickScenario(s)}>{SCENARIOS[s].label}</button>)}
          </div>
          <small style={{ marginTop: 6 }}>{SCENARIOS[scenario].hint}. Varsayımları aşağıdan değiştirebilirsin.</small>
        </div>

        <label className="switch">
          <input type="checkbox" checked={includeMarket} onChange={(e) => { touch(); setIncludeMarket(e.target.checked) }} />
          <span><b>BeeBak Market ile satış potansiyelini dahil et</b><small>Market henüz hazırlık aşamasındadır. Bu kalem, balının bir kısmını daha iyi fiyata satabildiğin varsayımına dayanır.</small></span>
        </label>

        <details className="adv">
          <summary>Varsayımları göster ve değiştir</summary>
          <div className="adv-grid">
            <NumField slider={false} label="Bal verimi artışı" value={a.yieldIncreasePct} onChange={(v) => setAssumption('yieldIncreasePct', v)} min={0} max={50} step={0.5} unit="%" decimals={1} />
            <NumField slider={false} label="Ek balda elde kalan pay" value={a.marginSharePct} onChange={(v) => setAssumption('marginSharePct', v)} min={0} max={100} step={1} unit="%" hint="Hasat ve ambalaj gibi ek masraflardan sonra" />
            <NumField slider={false} label="Önlenebilecek koloni kaybı" value={a.preventableLossPct} onChange={(v) => setAssumption('preventableLossPct', v)} min={0} max={100} step={1} unit="%" hint="Kaybedilen kolonilerin yüzdesi" />
            <NumField slider={false} label="Bir koloninin yenileme maliyeti" value={a.replacementCost * k} onChange={(v) => setAssumption('replacementCost', v / k)} min={0} max={1000 * k} step={1} unit={unit} decimals={2} />
            <NumField slider={false} label="Kovan başına yem tasarrufu" value={a.feedSavingPerHive * k} onChange={(v) => setAssumption('feedSavingPerHive', v / k)} min={0} max={50 * k} step={0.05} unit={unit} decimals={2} />
            <NumField slider={false} label="Kovan başına kazanılan süre" value={a.laborHoursPerHive} onChange={(v) => setAssumption('laborHoursPerHive', v)} min={0} max={20} step={0.05} unit="saat" decimals={2} />
            <NumField slider={false} label="Bir çalışma saatinin değeri" value={a.laborHourValue * k} onChange={(v) => setAssumption('laborHourValue', v / k)} min={0} max={100 * k} step={0.1} unit={unit} decimals={2} />
            <NumField slider={false} label="Daha iyi fiyata satılacak bal" value={a.premiumSharePct} onChange={(v) => setAssumption('premiumSharePct', v)} min={0} max={100} step={1} unit="%" hint="Mevcut üretimin yüzdesi; üretimi aşamaz" />
            <NumField slider={false} label="Kilogram başına ilave net marj" value={a.premiumMarginPerKg * k} onChange={(v) => setAssumption('premiumMarginPerKg', v / k)} min={0} max={20 * k} step={0.05} unit={unit} decimals={2} />
          </div>
        </details>
      </div>

      <div className="calc-out" aria-live="polite">
        <span className="tag honey">Tahmini sonuç · garanti değildir</span>
        <p className="calc-title">Tahmini net ekonomik kazanç (yıllık)</p>
        <div className={'calc-big num' + (r.netEconomic < 0 ? ' neg' : '')} data-testid="net-economic">{m(r.netEconomic)}</div>
        <p className="fine" style={{ marginBottom: 0 }}>
          {r.netEconomic < 0
            ? 'Bu rakamlarla tahmini fayda, abonelik bedelini karşılamıyor. Daha küçük bir paket veya farklı varsayımlarla tekrar dene.'
            : <>Yatırım getirisi: <b style={{ color: 'var(--forest)' }}>{fmtMultiple(r.roiEconomic)}</b> (ödediğin her 1 {tryOk ? 'TL' : 'dolar'} için net {fmtDec(r.roiEconomic ?? 0, 2)})</>}
        </p>

        <table className="ledger">
          <tbody>
            <tr><td>Yıllık tahmini ek gelir<small>Ek bal {m(r.extraHoney)}{includeMarket ? ` + daha iyi satış fiyatı ${m(r.premium)}` : ''}</small></td><td>{m(r.extraIncome)}</td></tr>
            <tr><td>Yıllık maliyet avantajı<small>Önlenen kayıp {m(r.preventedLoss)} + yem {m(r.feed)} + işçilik {m(r.labor)}</small></td><td>{m(r.costAdvantage)}</td></tr>
            <tr className="sum"><td>Toplam ekonomik fayda</td><td>{m(r.total)}</td></tr>
            <tr className="neg"><td>{pkg.name} yıllık ücreti</td><td>−{m(r.fee)}</td></tr>
            <tr className="hl"><td>Tahmini net ekonomik kazanç</td><td data-testid="net-economic-row">{m(r.netEconomic)}</td></tr>
            <tr><td>Tahmini net nakit kazancı<small>İşçilik tasarrufu ({fmtInt(r.laborHours)} saat) nakit olmadığı için hariç</small></td><td data-testid="net-cash">{m(r.netCash)}</td></tr>
            <tr><td>Net nakit getirisi</td><td>{fmtMultiple(r.roiCash)}</td></tr>
          </tbody>
        </table>

        <div className="compare">
          <div className={includeMarket ? '' : 'on'}><span>Market hariç</span><b className="num">{m(rWithout.netEconomic)}</b><small>{fmtMultiple(rWithout.roiEconomic)}</small></div>
          <div className={includeMarket ? 'on' : ''}><span>Market dahil</span><b className="num">{m(rWith.netEconomic)}</b><small>{fmtMultiple(rWith.roiEconomic)}</small></div>
        </div>

        <Link to="/iletisim" className="sbtn primary block" onClick={onContact}>Bu kazanç için benimle iletişime geçin</Link>
        <p className="fine" style={{ margin: '14px 0 0' }}>
          Yıllık üretim {fmtInt(r.production)} kg · ek bal {fmtInt(r.extraHoneyKg)} kg · kurtarılan koloni {fmtDec(r.savedColonies, 1)} · daha iyi fiyata satılan bal {fmtInt(r.premiumKg)} kg.
          Bu bir tahmindir; doğrulanmış sonuç değildir.
        </p>
      </div>
    </div>
  )
}
