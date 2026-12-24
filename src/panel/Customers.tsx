import { FormEvent, useEffect, useState } from 'react'
import { Link, useNavigate, useParams, useSearchParams } from 'react-router-dom'
import { api, items } from './api'
import { Campaign, Customer, Dealer, Device, PLANS, Page, Payment, STATUS_TR, planListPrice, planName, planOption } from './types'
import { Barcode, date, ErrorBox, Field, Modal, money, Pill, run, tr, useAuth, useData, useForm } from './ui'

const STATUSES = ['LEAD', 'TRIAL', 'ACTIVE', 'PAST_DUE', 'SUSPENDED', 'CANCELLED'] as const

export function Customers() {
  const { can, isAdmin } = useAuth()
  const [params, setParams] = useSearchParams()
  const [q, setQ] = useState('')
  const status = params.get('durum') ?? ''
  const [plan, setPlan] = useState('')
  const [dealerId, setDealerId] = useState('')
  const query = new URLSearchParams({ ...(q && { q }), ...(status && { status }), ...(plan && { plan }), ...(dealerId && { dealerId }), pageSize: '200' })
  const { data, error } = useData<Page<Customer>>(`/customers?${query}`)
  const { data: dealers } = useData<Dealer[] | Page<Dealer>>(isAdmin ? '/dealers' : null)
  const list = data ? items(data) : null
  return (
    <>
      <div className="topbar">
        <h1>Müşteriler</h1><div className="sp" />
        {can('customers.write') && <Link className="btn" to="/panel/musteriler/yeni">Yeni müşteri</Link>}
      </div>
      <div className="filters">
        <input type="search" placeholder="Ad, barkod, telefon, il veya AKS no ile ara" value={q} onChange={(e) => setQ(e.target.value)} aria-label="Müşteri ara" />
        <select value={status} onChange={(e) => setParams(e.target.value ? { durum: e.target.value } : {})} aria-label="Hesap statüsü">
          <option value="">Tüm statüler</option>{STATUSES.map((s) => <option key={s} value={s}>{STATUS_TR[s]}</option>)}
        </select>
        <select value={plan} onChange={(e) => setPlan(e.target.value)} aria-label="Plan"><option value="">Tüm paketler</option>{PLANS.map((p) => <option key={p} value={p}>{planName(p)}</option>)}</select>
        {isAdmin && dealers && (
          <select value={dealerId} onChange={(e) => setDealerId(e.target.value)} aria-label="Bayi"><option value="">Tüm bayiler</option>{items(dealers).map((d) => <option key={d.id} value={d.id}>{d.companyName}</option>)}</select>
        )}
      </div>
      <ErrorBox error={error} />
      <div className="tbl">
        <table className="data">
          <thead><tr><th>Müşteri</th><th>Barkod</th><th>İl</th><th>Paket</th><th className="r">Kovan</th><th className="r">Abonelik</th><th>Statü</th><th>Sözleşme bitişi</th><th className="r">Borç</th>{isAdmin && <th>Bayi</th>}</tr></thead>
          <tbody>
            {list?.map((c) => (
              <tr key={c.id}>
                <td><Link to={`/panel/musteriler/${c.id}`}>{c.fullName}</Link><div style={{ fontSize: 13, color: 'var(--muted)' }}>{c.phone}</div></td>
                <td className="mono">{c.barcode}</td>
                <td>{c.address?.city ?? '—'}</td>
                <td>{planName(c.plan)}</td>
                <td className="r">{c.sensorHiveCount} / {c.hiveCount}</td>
                <td className="r">{money(c.subscriptionFee, c.currency)}<div style={{ fontSize: 12, color: 'var(--muted)' }}>{tr(c.billingCycle)}</div></td>
                <td><Pill v={c.accountStatus} /></td>
                <td>{date(c.contractEnd)}</td>
                <td className="r" style={{ color: c.balance ? 'var(--danger)' : undefined, fontWeight: c.balance ? 700 : 400 }}>{c.balance ? money(c.balance, c.currency) : '—'}</td>
                {isAdmin && <td>{c.dealerName ?? '—'}</td>}
              </tr>
            ))}
          </tbody>
        </table>
        {list && !list.length && <div className="empty">Bu filtrelerle müşteri bulunamadı.</div>}
        {!list && !error && <div className="empty">Yükleniyor…</div>}
      </div>
      {list && <p className="note">{list.length} müşteri</p>}
    </>
  )
}

const isoToday = () => new Date().toISOString().slice(0, 10)
function endDate(start: string, years: number) {
  if (!start) return ''
  const d = new Date(start + 'T12:00:00Z'); d.setUTCFullYear(d.getUTCFullYear() + years); d.setUTCDate(d.getUTCDate() - 1)
  return d.toISOString().slice(0, 10)
}
const blank = (): Customer => ({
  id: '', barcode: '', type: 'INDIVIDUAL', fullName: '', companyName: null, nationalId: '', taxOffice: null, beekeeperRegNo: '', associationName: '',
  phone: '', email: '', address: { line: '', district: '', city: '', postalCode: '', country: 'TR' }, location: { lat: null, lng: null },
  isMigratory: false, hiveCount: 0, sensorHiveCount: 0, plan: 'START', subscriptionFee: planListPrice('START'), currency: 'USD', billingCycle: 'YEARLY',
  paymentMethod: 'BANK_TRANSFER', paymentDay: 15, iban: null, invoiceTitle: null, accountStatus: 'LEAD', contractStart: isoToday(),
  contractEnd: endDate(isoToday(), 3), contractYears: 3, autoRenew: true, campaignCode: null, dealerId: null,
  kvkkConsent: false, marketingConsent: false, dataSharingConsent: false, notes: '', createdAt: '', updatedAt: '',
})

/** Sunucudan gelen kaydı form için güvenli hâle getirir (null alanlar). */
function normalize(c: Customer): Customer {
  const b = blank()
  const out = { ...b, ...c } as Customer
  out.address = { ...b.address, ...Object.fromEntries(Object.entries(c.address ?? {}).map(([k, val]) => [k, val ?? ''])) } as Customer['address']
  out.location = { lat: c.location?.lat ?? null, lng: c.location?.lng ?? null }
  for (const k of ['fullName', 'nationalId', 'beekeeperRegNo', 'associationName', 'phone', 'email', 'notes', 'contractStart', 'contractEnd'] as const) out[k] = (c[k] ?? '') as never
  return out
}
const loadCustomer = (id: string) => api.get<Customer>(`/customers/${id}`).then(normalize)

/** Form değerlerini API'nin beklediği gövdeye çevirir: salt okunur alanları atar, boş metinleri null yapar. */
function toPayload(v: Customer) {
  const { id: _i, barcode: _b, createdAt: _c, updatedAt: _u, balance: _bal, lastPaymentAt: _l, dealerName: _d, userId: _uid, ...rest } = v
  const p: Record<string, unknown> = { ...rest }
  for (const [k, val] of Object.entries(p)) if (typeof val === 'string' && val.trim() === '') p[k] = null
  p.fullName = v.fullName.trim()
  p.notes = v.notes ?? ''
  p.nationalId = v.nationalId ? v.nationalId.replace(/\D/g, '') || null : null
  p.iban = v.iban ? v.iban.replace(/\s/g, '').toUpperCase() : null
  p.campaignCode = v.campaignCode ? v.campaignCode.trim().toUpperCase() : null
  p.location = v.location.lat != null && v.location.lng != null ? v.location : null
  p.address = Object.fromEntries(Object.entries(v.address).map(([k, val]) => [k, val === '' ? null : val]))
  return p
}

type Tab = 'bilgi' | 'adres' | 'abonelik' | 'odeme' | 'cihaz' | 'mobil'

export function CustomerDetail() {
  const { id } = useParams()
  const isNew = id === 'yeni'
  const nav = useNavigate()
  const { can, isAdmin, user } = useAuth()
  const { v, setV, set, bind, check } = useForm<Customer>(blank())
  const [tab, setTab] = useState<Tab>('bilgi')
  const [error, setError] = useState('')
  const [saved, setSaved] = useState('')
  const [busy, setBusy] = useState(false)
  const [campaignInfo, setCampaignInfo] = useState('')
  const { data: dealers } = useData<Dealer[] | Page<Dealer>>(isAdmin ? '/dealers' : null)
  const canWrite = can('customers.write')
  const locked = !isAdmin // bayi: ücret, statü, bayi alanları kilitli

  useEffect(() => {
    if (isNew) { setV(blank()); setTab('bilgi'); return }
    loadCustomer(id!).then(setV).catch((e: Error) => setError(e.message))
  }, [id, isNew, setV])

  const setAddr = (k: keyof Customer['address'], val: string) => set('address', { ...v.address, [k]: val })
  const setLoc = (k: 'lat' | 'lng', val: string) => set('location', { ...v.location, [k]: val === '' ? null : Number(val) })
  const suggestFee = () => set('subscriptionFee', planListPrice(v.plan, v.billingCycle))

  async function checkCampaign() {
    if (!v.campaignCode) return setCampaignInfo('')
    try {
      // Backend { valid, reason, campaign } döner; demo modu doğrudan kampanyayı döner.
      const r = await api.get<Campaign | { valid: boolean; reason?: string; campaign?: Campaign }>(`/campaigns/validate/${encodeURIComponent(v.campaignCode.trim().toUpperCase())}`)
      const c = 'valid' in r ? r.campaign : r
      if (!c || ('valid' in r && !r.valid)) return setCampaignInfo('✗ Kampanya kodu geçersiz veya süresi dolmuş')
      setCampaignInfo(`✓ ${c.name}: ${c.discountType === 'PERCENT' ? `%${c.discountValue} indirim` : c.discountType === 'AMOUNT' ? `${c.discountValue} indirim` : `${c.discountValue} ay ücretsiz`}`)
    } catch (e) { setCampaignInfo('✗ ' + (e as Error).message) }
  }

  async function save(e: FormEvent) {
    e.preventDefault()
    if (!v.kvkkConsent) { setTab('bilgi'); return setError('KVKK aydınlatma onayı alınmadan müşteri kaydedilemez.') }
    setBusy(true); setSaved('')
    const payload = toPayload(v)
    const ok = await run(async () => {
      if (isNew) { const c = await api.post<Customer>('/customers', payload); nav(`/panel/musteriler/${c.id}`, { replace: true }) }
      else setV(normalize(await api.patch<Customer>(`/customers/${id}`, payload)))
    }, setError)
    setBusy(false)
    if (ok) setSaved('Kaydedildi')
  }

  async function remove() {
    if (!confirm(`${v.fullName} ve tüm ödeme kayıtları silinecek. Bu işlem geri alınamaz. Emin misiniz?`)) return
    if (await run(() => api.del(`/customers/${id}`), setError)) nav('/panel/musteriler')
  }

  const tabs: [Tab, string][] = [['bilgi', 'Müşteri bilgileri'], ['adres', 'Adres ve konum'], ['abonelik', 'Abonelik ve ödeme bilgileri']]
  if (!isNew) { if (can('payments.read')) tabs.push(['odeme', 'Ödeme geçmişi']); if (can('devices.read')) tabs.push(['cihaz', 'Cihazlar']); if (isAdmin) tabs.push(['mobil', 'Mobil hesap']) }
  const formTab = ['bilgi', 'adres', 'abonelik'].includes(tab)

  return (
    <>
      <div className="topbar">
        <Link to="/panel/musteriler" className="btn small ghost">← Müşteriler</Link>
        <h1>{isNew ? 'Yeni müşteri' : v.fullName || '…'}</h1>
        {!isNew && <Pill v={v.accountStatus} />}
        <div className="sp" />
        {!isNew && can('customers.delete') && isAdmin && <button className="btn small danger" onClick={remove}>Müşteriyi sil</button>}
      </div>
      <ErrorBox error={error} />
      <div className="tabs" role="tablist">{tabs.map(([k, l]) => <button key={k} role="tab" aria-selected={tab === k} className={tab === k ? 'on' : ''} onClick={() => setTab(k)}>{l}</button>)}</div>

      {formTab && (
        <form className="form" onSubmit={save}>
          <fieldset disabled={!canWrite} style={{ border: 0, padding: 0, margin: 0, display: 'grid', gap: 16 }}>
            {tab === 'bilgi' && (
              <div className="grid-2" style={{ alignItems: 'start' }}>
                <div className="box form">
                  <h2>Kimlik ve iletişim</h2>
                  <div className="row">
                    <Field label="Müşteri tipi"><select {...bind('type')}><option value="INDIVIDUAL">Bireysel</option><option value="COMPANY">Kurumsal</option></select></Field>
                    <Field label={v.type === 'COMPANY' ? 'Yetkili ad soyad' : 'Ad soyad'}><input {...bind('fullName')} required /></Field>
                  </div>
                  {v.type === 'COMPANY' && <div className="row">
                    <Field label="Firma unvanı"><input value={v.companyName ?? ''} onChange={(e) => set('companyName', e.target.value)} /></Field>
                    <Field label="Vergi dairesi"><input value={v.taxOffice ?? ''} onChange={(e) => set('taxOffice', e.target.value)} /></Field>
                  </div>}
                  <div className="row">
                    <Field label={v.type === 'COMPANY' ? 'Vergi no' : 'T.C. kimlik no'}><input {...bind('nationalId')} inputMode="numeric" maxLength={11} /></Field>
                    <Field label="Telefon"><input {...bind('phone')} type="tel" required placeholder="+90 5xx xxx xx xx" /></Field>
                  </div>
                  <Field label="E-posta" hint="Mobil uygulama girişi için kullanılır"><input {...bind('email')} type="email" /></Field>
                  <h2 style={{ marginTop: 8 }}>Arıcılık bilgileri</h2>
                  <div className="row">
                    <Field label="Arıcılık Kayıt Sistemi (AKS) no"><input {...bind('beekeeperRegNo')} /></Field>
                    <Field label="Üye olduğu birlik"><input {...bind('associationName')} /></Field>
                  </div>
                  <div className="row">
                    <Field label="Toplam kovan sayısı"><input {...bind('hiveCount')} type="number" min={0} /></Field>
                    <Field label="Sensör takılacak kovan" hint="Pakete göre: Start 3, Pro 10, Elite 20 sensör"><input {...bind('sensorHiveCount')} type="number" min={0} /></Field>
                  </div>
                  <label className="check"><input type="checkbox" {...check('isMigratory')} /> Gezgin arıcı (kovanlarını sezon içinde taşıyor)</label>
                </div>
                <div style={{ display: 'grid', gap: 18 }}>
                  <div className="box">
                    <h2>Barkod (müşteri tekil ID)</h2>
                    {v.barcode ? <><Barcode value={v.barcode} /><p className="note">Barkod değiştirilemez. Sözleşme, cihaz kutusu ve saha formlarında bu kod kullanılır.</p><button type="button" className="btn small ghost" onClick={() => window.print()}>Yazdır</button></>
                      : <p>Barkod, müşteri kaydedildiğinde sistem tarafından otomatik üretilir.</p>}
                  </div>
                  <div className="box form">
                    <h2>Onaylar</h2>
                    <label className="check"><input type="checkbox" {...check('kvkkConsent')} /> KVKK aydınlatma metni okundu ve onaylandı (zorunlu)</label>
                    <label className="check"><input type="checkbox" {...check('marketingConsent')} /> Kampanya ve duyurular için ileti izni</label>
                    <label className="check"><input type="checkbox" {...check('dataSharingConsent')} /> Bölgesel üretim takibi için anonim veri paylaşımı izni</label>
                    <Field label="Notlar"><textarea {...bind('notes')} /></Field>
                  </div>
                </div>
              </div>
            )}

            {tab === 'adres' && (
              <div className="grid-2" style={{ alignItems: 'start' }}>
                <div className="box form">
                  <h2>Fatura / iletişim adresi</h2>
                  <Field label="Adres"><input value={v.address.line} onChange={(e) => setAddr('line', e.target.value)} /></Field>
                  <div className="row3">
                    <Field label="İl"><input value={v.address.city} onChange={(e) => setAddr('city', e.target.value)} required /></Field>
                    <Field label="İlçe"><input value={v.address.district} onChange={(e) => setAddr('district', e.target.value)} /></Field>
                    <Field label="Posta kodu"><input value={v.address.postalCode} onChange={(e) => setAddr('postalCode', e.target.value)} /></Field>
                  </div>
                </div>
                <div className="box form">
                  <h2>Arılık konumu</h2>
                  <div className="row">
                    <Field label="Enlem"><input type="number" step="any" min={-90} max={90} value={v.location.lat ?? ''} onChange={(e) => setLoc('lat', e.target.value)} /></Field>
                    <Field label="Boylam"><input type="number" step="any" min={-180} max={180} value={v.location.lng ?? ''} onChange={(e) => setLoc('lng', e.target.value)} /></Field>
                  </div>
                  <div className="actions">
                    <button type="button" className="btn small ghost" onClick={() => navigator.geolocation?.getCurrentPosition((p) => set('location', { lat: +p.coords.latitude.toFixed(5), lng: +p.coords.longitude.toFixed(5) }), () => setError('Konum alınamadı. Tarayıcı izinlerini kontrol edin.'))}>Bulunduğum konumu al</button>
                    {v.location.lat != null && v.location.lng != null && <a className="btn small ghost" target="_blank" rel="noreferrer" href={`https://www.openstreetmap.org/?mlat=${v.location.lat}&mlon=${v.location.lng}#map=13/${v.location.lat}/${v.location.lng}`}>Haritada aç ↗</a>}
                  </div>
                  <p className="note">Arılık konumu gizli tutulur; yalnızca kurulum ve servis ekibi görür. Gezgin arıcılarda merkez cihazın GPS'i güncel konumu ayrıca bildirir.</p>
                </div>
              </div>
            )}

            {tab === 'abonelik' && (
              <div className="grid-2" style={{ alignItems: 'start' }}>
                <div className="box form">
                  <h2>Hesap ve sözleşme</h2>
                  <div className="row">
                    <Field label="Hesap statüsü" hint={locked ? 'Bayi yalnızca Aday → Deneme geçişi yapabilir' : undefined}>
                      <select {...bind('accountStatus')}>{STATUSES.map((s) => <option key={s} value={s} disabled={locked && !(s === v.accountStatus || (s === 'TRIAL' || s === 'LEAD'))}>{STATUS_TR[s]}</option>)}</select>
                    </Field>
                    <Field label="Paket"><select {...bind('plan')}>{PLANS.map((p) => <option key={p} value={p}>{planOption(p)}</option>)}</select></Field>
                  </div>
                  <div className="row3">
                    <Field label="Hesap başlangıç tarihi"><input type="date" value={v.contractStart} onChange={(e) => setV((p) => ({ ...p, contractStart: e.target.value, contractEnd: endDate(e.target.value, p.contractYears) }))} required /></Field>
                    <Field label="Sözleşme süresi (yıl)" hint="En az 3 yıl"><input type="number" min={3} max={10} value={v.contractYears} onChange={(e) => setV((p) => ({ ...p, contractYears: +e.target.value, contractEnd: endDate(p.contractStart, +e.target.value || 3) }))} /></Field>
                    <Field label="Hesap bitiş tarihi"><input type="date" {...bind('contractEnd')} required /></Field>
                  </div>
                  <label className="check"><input type="checkbox" {...check('autoRenew')} /> Sözleşme bitiminde otomatik yenile</label>
                  <div className="row">
                    <Field label="Kampanya tanımlama kodu" hint={campaignInfo || 'Varsa girin; çıkınca doğrulanır'}><input value={v.campaignCode ?? ''} onChange={(e) => set('campaignCode', e.target.value)} onBlur={checkCampaign} style={{ textTransform: 'uppercase' }} /></Field>
                    {isAdmin && dealers && <Field label="Bayi / satış temsilcisi"><select value={v.dealerId ?? ''} onChange={(e) => set('dealerId', e.target.value || null)}><option value="">Doğrudan satış</option>{items(dealers).map((d) => <option key={d.id} value={d.id}>{d.companyName}</option>)}</select></Field>}
                    {!isAdmin && <Field label="Bayi"><input readOnly value={v.dealerName ?? user?.fullName ?? ''} /></Field>}
                  </div>
                </div>
                <div className="box form">
                  <h2>Abonelik ücreti ve ödeme bilgileri</h2>
                  <div className="row3">
                    <Field label="Abonelik ücreti"><input type="number" min={0} step="0.01" {...bind('subscriptionFee')} disabled={locked} /></Field>
                    <Field label="Para birimi"><select {...bind('currency')} disabled={locked}><option>USD</option><option>TRY</option></select></Field>
                    <Field label="Fatura dönemi"><select {...bind('billingCycle')}><option value="YEARLY">Yıllık</option><option value="MONTHLY">Aylık</option></select></Field>
                  </div>
                  {isAdmin && <div><button type="button" className="btn small ghost" onClick={suggestFee}>Liste fiyatını uygula</button> <small style={{ color: 'var(--muted)' }}>{PLANS.map((p) => `${planName(p)}: yıllık ${planListPrice(p)} USD`).join(' · ')}</small></div>}
                  {locked && <p className="note" style={{ margin: 0 }}>Abonelik ücretini yalnızca sistem yöneticisi belirler.</p>}
                  <div className="row">
                    <Field label="Ödeme yöntemi"><select {...bind('paymentMethod')}>{['BANK_TRANSFER', 'CREDIT_CARD', 'DIRECT_DEBIT', 'CASH'].map((m) => <option key={m} value={m}>{STATUS_TR[m]}</option>)}</select></Field>
                    <Field label="Ödeme günü (ayın)"><input type="number" min={1} max={28} {...bind('paymentDay')} /></Field>
                  </div>
                  <Field label="Fatura unvanı"><input value={v.invoiceTitle ?? ''} onChange={(e) => set('invoiceTitle', e.target.value)} placeholder="Boşsa ad soyad kullanılır" /></Field>
                  <Field label="IBAN (otomatik ödeme / iade için)"><input value={v.iban ?? ''} onChange={(e) => set('iban', e.target.value)} placeholder="TR.." className="mono" /></Field>
                  <p className="note" style={{ margin: 0 }}>Kart numarası bu sistemde saklanmaz. Kartlı tahsilat, ödeme kuruluşu (ör. iyzico) entegrasyonu ile yapılacaktır.</p>
                </div>
              </div>
            )}
          </fieldset>
          {canWrite && <div className="actions" style={{ alignItems: 'center' }}>
            <button className="btn dark" disabled={busy}>{busy ? 'Kaydediliyor…' : isNew ? 'Müşteriyi kaydet' : 'Değişiklikleri kaydet'}</button>
            {saved && <span role="status" style={{ color: 'var(--green)', fontWeight: 700 }}>✓ {saved}</span>}
          </div>}
        </form>
      )}

      {tab === 'odeme' && !isNew && <PaymentHistory customer={v} onChange={() => loadCustomer(id!).then(setV)} />}
      {tab === 'cihaz' && !isNew && <CustomerDevices customerId={v.id} />}
      {tab === 'mobil' && !isNew && <MobileAccount customer={v} onChange={setV} />}
    </>
  )
}

function PaymentHistory({ customer, onChange }: { customer: Customer; onChange: () => void }) {
  const { can, isAdmin } = useAuth()
  const { data, error, reload } = useData<Payment[]>(`/customers/${customer.id}/payments`)
  const [err, setErr] = useState('')
  const [adding, setAdding] = useState(false)
  const write = isAdmin && can('payments.write')
  const after = () => { reload(); onChange() }
  const paid = data?.filter((p) => p.status === 'PAID').reduce((s, p) => s + p.amount, 0) ?? 0
  const overdue = data?.filter((p) => p.status === 'OVERDUE').reduce((s, p) => s + p.amount, 0) ?? 0
  const pending = data?.filter((p) => p.status === 'PENDING').reduce((s, p) => s + p.amount, 0) ?? 0
  return (
    <>
      <div className="stats">
        <div className="stat"><span>Tahsil edilen</span><b>{money(paid, customer.currency)}</b></div>
        <div className="stat"><span>Gecikmiş</span><b style={{ color: overdue ? 'var(--danger)' : undefined }}>{money(overdue, customer.currency)}</b></div>
        <div className="stat"><span>Bekleyen</span><b>{money(pending, customer.currency)}</b></div>
        <div className="stat"><span>Son ödeme</span><b style={{ fontSize: 20 }}>{date(customer.lastPaymentAt)}</b></div>
      </div>
      <ErrorBox error={error || err} />
      {write && <div className="actions" style={{ marginBottom: 14 }}>
        <button className="btn small" onClick={() => setAdding(true)}>Ödeme kaydı ekle</button>
        <button className="btn small ghost" onClick={() => run(() => api.post(`/customers/${customer.id}/payments/generate`), setErr).then(after)}>Sözleşmeye göre ödeme planı üret</button>
      </div>}
      <div className="tbl">
        <table className="data">
          <thead><tr><th>Dönem</th><th>Vade</th><th className="r">Tutar</th><th>Ödeme alındı mı?</th><th>Ödeme tarihi</th><th>Yöntem</th><th>Dekont / referans</th><th>Not</th>{write && <th />}</tr></thead>
          <tbody>
            {data?.map((p) => (
              <tr key={p.id}>
                <td className="mono">{p.period}</td><td>{date(p.dueDate)}</td><td className="r">{money(p.amount, p.currency)}</td>
                <td><Pill v={p.status} /></td><td>{date(p.paidAt)}</td><td>{tr(p.method)}</td><td className="mono">{p.reference || '—'}</td><td>{p.note}</td>
                {write && <td><div className="actions">
                  {p.status !== 'PAID' && <button className="btn small" onClick={() => { const reference = prompt('Dekont / referans no (isteğe bağlı)') ?? ''; run(() => api.patch(`/payments/${p.id}`, { status: 'PAID', method: customer.paymentMethod, reference }), setErr).then(after) }}>Ödendi işaretle</button>}
                  {p.status === 'PAID' && <button className="btn small ghost" onClick={() => confirm('Ödeme “bekliyor” durumuna alınsın mı?') && run(() => api.patch(`/payments/${p.id}`, { status: 'PENDING' }), setErr).then(after)}>Geri al</button>}
                  <button className="btn small danger" onClick={() => confirm('Bu ödeme kaydı silinsin mi?') && run(() => api.del(`/payments/${p.id}`), setErr).then(after)}>Sil</button>
                </div></td>}
              </tr>
            ))}
          </tbody>
        </table>
        {data && !data.length && <div className="empty">Henüz ödeme kaydı yok.</div>}
      </div>
      {!write && <p className="note">Ödeme kayıtlarını yalnızca sistem yöneticisi ekleyebilir ve değiştirebilir.</p>}
      {adding && <PaymentModal customer={customer} onClose={() => setAdding(false)} onSaved={() => { setAdding(false); after() }} />}
    </>
  )
}

function PaymentModal({ customer, onClose, onSaved }: { customer: Customer; onClose: () => void; onSaved: () => void }) {
  const { v, bind } = useForm({ period: isoToday().slice(0, 7), dueDate: isoToday(), amount: customer.subscriptionFee, status: 'PAID', method: customer.paymentMethod as string, reference: '', note: '' })
  const [err, setErr] = useState('')
  return (
    <Modal title="Ödeme kaydı ekle" onClose={onClose}>
      <form className="form" onSubmit={(e) => { e.preventDefault(); run(() => api.post(`/customers/${customer.id}/payments`, v), setErr).then((ok) => ok && onSaved()) }}>
        <div className="row3">
          <Field label="Dönem"><input type="month" {...bind('period')} required /></Field>
          <Field label="Vade tarihi"><input type="date" {...bind('dueDate')} required /></Field>
          <Field label={`Tutar (${customer.currency})`}><input type="number" min={0} step="0.01" {...bind('amount')} required /></Field>
        </div>
        <div className="row3">
          <Field label="Durum"><select {...bind('status')}>{['PAID', 'PENDING', 'REFUNDED', 'CANCELLED'].map((s) => <option key={s} value={s}>{STATUS_TR[s]}</option>)}</select></Field>
          <Field label="Yöntem"><select {...bind('method')}>{['BANK_TRANSFER', 'CREDIT_CARD', 'DIRECT_DEBIT', 'CASH'].map((m) => <option key={m} value={m}>{STATUS_TR[m]}</option>)}</select></Field>
          <Field label="Dekont / referans"><input {...bind('reference')} /></Field>
        </div>
        <Field label="Not"><input {...bind('note')} /></Field>
        <ErrorBox error={err} />
        <div className="actions"><button className="btn dark">Kaydet</button><button type="button" className="btn ghost" onClick={onClose}>Vazgeç</button></div>
      </form>
    </Modal>
  )
}

function CustomerDevices({ customerId }: { customerId: string }) {
  const { data, error } = useData<Device[] | Page<Device>>(`/devices?customerId=${customerId}`)
  const list = data ? items(data) : null
  return (
    <>
      <ErrorBox error={error} />
      <div className="tbl">
        <table className="data">
          <thead><tr><th>Seri no</th><th>Tip</th><th>DevEUI</th><th>Durum</th><th className="r">Pil</th><th>Son veri</th><th>Yazılım</th></tr></thead>
          <tbody>{list?.map((d) => <tr key={d.id}><td className="mono">{d.serial}</td><td>{d.type === 'HUB' ? 'Bee Hub' : d.type === 'PRO' ? 'Bee Pro' : 'Bee Mini'}</td><td className="mono">{d.devEui || '—'}</td><td><Pill v={d.status} /></td><td className="r">{d.batteryPct != null ? `%${d.batteryPct}` : '—'}</td><td>{d.lastSeenAt ? new Date(d.lastSeenAt).toLocaleString('tr-TR') : '—'}</td><td className="mono">{d.firmware}</td></tr>)}</tbody>
        </table>
        {list && !list.length && <div className="empty">Bu müşteriye atanmış cihaz yok. Cihazlar ekranından atama yapabilirsiniz.</div>}
      </div>
    </>
  )
}

function MobileAccount({ customer, onChange }: { customer: Customer; onChange: (c: Customer) => void }) {
  const [err, setErr] = useState('')
  const [result, setResult] = useState<{ email: string; temporaryPassword: string } | null>(null)
  return (
    <div className="box" style={{ maxWidth: 620 }}>
      <h2>Mobil uygulama hesabı</h2>
      <ErrorBox error={err} />
      {customer.userId && !result && <p>Bu müşterinin mobil giriş hesabı açılmış: <b>{customer.email}</b></p>}
      {!customer.userId && !result && <>
        <p>Müşterinin kovanlarını telefondan görebilmesi için <b>{customer.email || '(e-posta girilmemiş)'}</b> adresiyle bir mobil giriş hesabı açın. Geçici şifre bir kez gösterilir.</p>
        <button className="btn" disabled={!customer.email} onClick={() => run(async () => { const r = await api.post<{ email: string; temporaryPassword: string }>(`/customers/${customer.id}/mobile-account`); setResult(r); onChange(await loadCustomer(customer.id)) }, setErr)}>Mobil hesap aç</button>
      </>}
      {result && <div className="alert">Hesap açıldı. E-posta: <b>{result.email}</b> · Geçici şifre: <b className="mono">{result.temporaryPassword}</b><br />Bu şifreyi müşteriye iletin; ilk girişte değiştirmesi istenir.</div>}
    </div>
  )
}
