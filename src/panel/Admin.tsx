import { useState } from 'react'
import { Link } from 'react-router-dom'
import { api, items } from './api'
import {
  ALL_PERMISSIONS, AuditEntry, Campaign, Customer, DEALER_DEFAULTS, Dealer, DealerPerformance, Device, Message, Page,
  Payment, Permission, PERMISSIONS, Role, STATUS_TR, User,
} from './types'
import { date, ErrorBox, Field, Modal, money, Pill, run, tr, useAuth, useData, useForm } from './ui'

const Loading = () => <div className="empty">Yükleniyor…</div>

// ---------------- Ödemeler
export function Payments() {
  const { isAdmin, can } = useAuth()
  const [status, setStatus] = useState('OVERDUE')
  const { data, error, reload } = useData<Page<Payment>>(`/payments?pageSize=200${status ? `&status=${status}` : ''}`)
  const [err, setErr] = useState('')
  const list = data ? items(data) : null
  const total = list?.reduce((s, p) => s + p.amount, 0) ?? 0
  return (
    <>
      <div className="topbar"><h1>Ödemeler</h1></div>
      <div className="filters">
        <select value={status} onChange={(e) => setStatus(e.target.value)} aria-label="Ödeme durumu">
          <option value="">Tümü</option>{['OVERDUE', 'PENDING', 'PAID', 'REFUNDED', 'CANCELLED'].map((s) => <option key={s} value={s}>{STATUS_TR[s]}</option>)}
        </select>
        {list && <span style={{ alignSelf: 'center' }}>{list.length} kayıt · toplam <b>{money(total)}</b></span>}
      </div>
      <ErrorBox error={error || err} />
      <div className="tbl">
        <table className="data">
          <thead><tr><th>Müşteri</th><th>Dönem</th><th>Vade</th><th className="r">Tutar</th><th>Durum</th><th>Ödeme tarihi</th><th>Referans</th>{isAdmin && <th />}</tr></thead>
          <tbody>
            {list?.map((p) => (
              <tr key={p.id}>
                <td><Link to={`/panel/musteriler/${p.customerId}`}>{p.customerName}</Link></td>
                <td className="mono">{p.period}</td><td>{date(p.dueDate)}</td><td className="r">{money(p.amount, p.currency)}</td>
                <td><Pill v={p.status} /></td><td>{date(p.paidAt)}</td><td className="mono">{p.reference || '—'}</td>
                {isAdmin && <td>{p.status !== 'PAID' && can('payments.write') && <button className="btn small" onClick={() => run(() => api.patch(`/payments/${p.id}`, { status: 'PAID' }), setErr).then(reload)}>Ödendi işaretle</button>}</td>}
              </tr>
            ))}
          </tbody>
        </table>
        {list && !list.length && <div className="empty">Bu durumda ödeme kaydı yok.</div>}
        {!list && !error && <Loading />}
      </div>
    </>
  )
}

// ---------------- Kampanyalar
const blankCampaign = (): Campaign => ({ id: '', code: '', name: '', description: '', discountType: 'PERCENT', discountValue: 10, validFrom: new Date().toISOString().slice(0, 10), validTo: `${new Date().getFullYear() + 1}-12-31`, maxUses: 100, usedCount: 0, active: true })

export function Campaigns() {
  const { can } = useAuth()
  const { data, error, reload } = useData<Campaign[] | Page<Campaign>>('/campaigns')
  const [edit, setEdit] = useState<Campaign | null>(null)
  const write = can('campaigns.write')
  const discount = (c: Campaign) => (c.discountType === 'PERCENT' ? `%${c.discountValue}` : c.discountType === 'AMOUNT' ? money(c.discountValue) : `${c.discountValue} ay ücretsiz`)
  return (
    <>
      <div className="topbar"><h1>Kampanyalar</h1><div className="sp" />{write && <button className="btn" onClick={() => setEdit(blankCampaign())}>Yeni kampanya</button>}</div>
      <ErrorBox error={error} />
      <div className="tbl">
        <table className="data">
          <thead><tr><th>Kod</th><th>Kampanya</th><th>İndirim</th><th>Geçerlilik</th><th className="r">Kullanım</th><th>Durum</th>{write && <th />}</tr></thead>
          <tbody>{data && items(data).map((c) => (
            <tr key={c.id}><td className="mono"><b>{c.code}</b></td><td>{c.name}<div style={{ fontSize: 13, color: 'var(--muted)' }}>{c.description}</div></td><td>{discount(c)}</td><td>{date(c.validFrom)} – {date(c.validTo)}</td><td className="r">{c.usedCount} / {c.maxUses}</td>
              <td><span className={'pill ' + (c.active ? 'ok' : '')}>{c.active ? 'Aktif' : 'Kapalı'}</span></td>{write && <td><button className="btn small ghost" onClick={() => setEdit(c)}>Düzenle</button></td>}</tr>
          ))}</tbody>
        </table>
        {!data && !error && <Loading />}
      </div>
      {edit && <CampaignModal c={edit} onClose={() => setEdit(null)} onSaved={() => { setEdit(null); reload() }} />}
    </>
  )
}

function CampaignModal({ c, onClose, onSaved }: { c: Campaign; onClose: () => void; onSaved: () => void }) {
  const { v, bind, check } = useForm(c)
  const [err, setErr] = useState('')
  const save = () => run(() => (c.id ? api.patch(`/campaigns/${c.id}`, v) : api.post('/campaigns', { ...v, code: v.code.toUpperCase() })), setErr).then((ok) => ok && onSaved())
  return (
    <Modal title={c.id ? 'Kampanyayı düzenle' : 'Yeni kampanya'} onClose={onClose}>
      <form className="form" onSubmit={(e) => { e.preventDefault(); save() }}>
        <div className="row"><Field label="Kampanya kodu"><input {...bind('code')} required disabled={!!c.id} style={{ textTransform: 'uppercase' }} pattern="[A-Za-z0-9]{3,20}" title="3–20 harf veya rakam" /></Field><Field label="Kampanya adı"><input {...bind('name')} required /></Field></div>
        <Field label="Açıklama"><input {...bind('description')} /></Field>
        <div className="row3">
          <Field label="İndirim türü"><select {...bind('discountType')}><option value="PERCENT">Yüzde</option><option value="AMOUNT">Tutar</option><option value="FREE_MONTHS">Ücretsiz ay</option></select></Field>
          <Field label="Değer"><input type="number" min={0} {...bind('discountValue')} required /></Field>
          <Field label="En fazla kullanım"><input type="number" min={1} {...bind('maxUses')} required /></Field>
        </div>
        <div className="row"><Field label="Başlangıç"><input type="date" {...bind('validFrom')} required /></Field><Field label="Bitiş"><input type="date" {...bind('validTo')} required /></Field></div>
        <label className="check"><input type="checkbox" {...check('active')} /> Kampanya aktif</label>
        <ErrorBox error={err} />
        <div className="actions"><button className="btn dark">Kaydet</button><button type="button" className="btn ghost" onClick={onClose}>Vazgeç</button>
          {c.id && <button type="button" className="btn danger" style={{ marginLeft: 'auto' }} onClick={() => confirm('Kampanya silinsin mi?') && run(() => api.del(`/campaigns/${c.id}`), setErr).then((ok) => ok && onSaved())}>Sil</button>}</div>
      </form>
    </Modal>
  )
}

// ---------------- Bayiler
const blankDealer = (): Dealer => ({ id: '', code: '', companyName: '', contactName: '', phone: '', email: '', city: '', region: '', commissionRate: 12, annualTarget: 25, status: 'ACTIVE', contractStart: new Date().toISOString().slice(0, 10), contractEnd: `${new Date().getFullYear() + 2}-12-31`, notes: '', createdAt: '' })

export function Dealers() {
  const { data, error, reload } = useData<Dealer[] | Page<Dealer>>('/dealers')
  const [edit, setEdit] = useState<Dealer | null>(null)
  const [perf, setPerf] = useState<Dealer | null>(null)
  return (
    <>
      <div className="topbar"><h1>Bayiler</h1><div className="sp" /><button className="btn" onClick={() => setEdit(blankDealer())}>Yeni bayi</button></div>
      <ErrorBox error={error} />
      <div className="tbl">
        <table className="data">
          <thead><tr><th>Kod</th><th>Bayi</th><th>Bölge</th><th>İletişim</th><th className="r">Komisyon</th><th className="r">Yıllık hedef</th><th>Sözleşme bitişi</th><th>Durum</th><th /></tr></thead>
          <tbody>{data && items(data).map((d) => (
            <tr key={d.id}><td className="mono">{d.code}</td><td><b>{d.companyName}</b><div style={{ fontSize: 13, color: 'var(--muted)' }}>{d.contactName}</div></td><td>{d.region} · {d.city}</td><td>{d.phone}<div style={{ fontSize: 13 }}>{d.email}</div></td>
              <td className="r">%{d.commissionRate}</td><td className="r">{d.annualTarget}</td><td>{date(d.contractEnd)}</td><td><Pill v={d.status} /></td>
              <td><div className="actions"><button className="btn small" onClick={() => setPerf(d)}>Performans</button><button className="btn small ghost" onClick={() => setEdit(d)}>Düzenle</button></div></td></tr>
          ))}</tbody>
        </table>
        {!data && !error && <Loading />}
      </div>
      <p className="note">Bayiye panel girişi vermek için Kullanıcılar ekranından “Bayi / satış temsilcisi” rolünde kullanıcı açıp bu bayiye bağlayın.</p>
      {edit && <DealerModal d={edit} onClose={() => setEdit(null)} onSaved={() => { setEdit(null); reload() }} />}
      {perf && <PerfModal d={perf} onClose={() => setPerf(null)} />}
    </>
  )
}

function DealerModal({ d, onClose, onSaved }: { d: Dealer; onClose: () => void; onSaved: () => void }) {
  const { v, bind } = useForm(d)
  const [err, setErr] = useState('')
  return (
    <Modal title={d.id ? 'Bayiyi düzenle' : 'Yeni bayi'} onClose={onClose}>
      <form className="form" onSubmit={(e) => { e.preventDefault(); run(() => (d.id ? api.patch(`/dealers/${d.id}`, v) : api.post('/dealers', v)), setErr).then((ok) => ok && onSaved()) }}>
        <div className="row"><Field label="Firma / birlik adı"><input {...bind('companyName')} required /></Field><Field label="Yetkili"><input {...bind('contactName')} required /></Field></div>
        <div className="row"><Field label="Telefon"><input {...bind('phone')} type="tel" required /></Field><Field label="E-posta"><input {...bind('email')} type="email" required /></Field></div>
        <div className="row3"><Field label="İl"><input {...bind('city')} required /></Field><Field label="Bölge"><input {...bind('region')} /></Field><Field label="Durum"><select {...bind('status')}><option value="ACTIVE">Aktif</option><option value="PASSIVE">Pasif</option></select></Field></div>
        <div className="row3"><Field label="Komisyon (%)"><input type="number" min={0} max={100} step="0.5" {...bind('commissionRate')} /></Field><Field label="Yıllık yeni arıcı hedefi"><input type="number" min={0} {...bind('annualTarget')} /></Field><Field label="Bayi kodu" hint="Boşsa otomatik"><input {...bind('code')} disabled={!!d.id} /></Field></div>
        <div className="row"><Field label="Sözleşme başlangıcı"><input type="date" {...bind('contractStart')} /></Field><Field label="Sözleşme bitişi"><input type="date" {...bind('contractEnd')} /></Field></div>
        <Field label="Notlar"><input {...bind('notes')} /></Field>
        <ErrorBox error={err} />
        <div className="actions"><button className="btn dark">Kaydet</button><button type="button" className="btn ghost" onClick={onClose}>Vazgeç</button>
          {d.id && <button type="button" className="btn danger" style={{ marginLeft: 'auto' }} onClick={() => confirm('Bayi silinsin mi?') && run(() => api.del(`/dealers/${d.id}`), setErr).then((ok) => ok && onSaved())}>Sil</button>}</div>
      </form>
    </Modal>
  )
}

function PerfModal({ d, onClose }: { d: Dealer; onClose: () => void }) {
  const { data: p, error } = useData<DealerPerformance>(`/dealers/${d.id}/performance`)
  return (
    <Modal title={`${d.companyName} — performans`} onClose={onClose}>
      <ErrorBox error={error} />
      {p && <ul className="spec">
        <li><span>Toplam müşteri</span><span>{p.customerCount} ({p.activeCount} aktif, {p.trialCount} deneme, {p.leadCount} aday)</span></li>
        <li><span>Bu yıl yeni arıcı / hedef</span><span>{p.newThisYear} / {p.annualTarget}</span></li>
        <li><span>Aylık yinelenen gelir</span><span>{money(p.monthlyRecurring)}</span></li>
        <li><span>Tahsil edilen</span><span>{money(p.collectedThisYear)}</span></li>
        <li><span>Komisyon hak edişi (%{d.commissionRate})</span><span>{money(p.commissionEarned)}</span></li>
      </ul>}
      <div className="actions" style={{ marginTop: 16 }}><Link className="btn small" to={`/panel/musteriler`}>Müşterileri gör</Link><button className="btn small ghost" onClick={onClose}>Kapat</button></div>
    </Modal>
  )
}

// ---------------- Cihazlar
export function Devices() {
  const { isAdmin, can } = useAuth()
  const [type, setType] = useState('')
  const [status, setStatus] = useState('')
  const { data, error, reload } = useData<Device[] | Page<Device>>('/devices?pageSize=200')
  const { data: custs } = useData<Page<Customer>>('/customers?pageSize=200')
  const [edit, setEdit] = useState<Device | null>(null)
  const write = isAdmin && can('devices.write')
  const cname = (id: string | null) => (custs ? items(custs).find((c) => c.id === id)?.fullName : undefined)
  const list = data ? items(data).filter((d) => (!type || d.type === type) && (!status || d.status === status)) : null
  return (
    <>
      <div className="topbar"><h1>Cihazlar</h1><div className="sp" />{write && <button className="btn" onClick={() => setEdit({ id: '', serial: '', devEui: '', type: 'MINI', firmware: '1.2.0', status: 'STOCK', batteryPct: 100, lastSeenAt: null, customerId: null, createdAt: '' })}>Cihaz ekle</button>}</div>
      <div className="filters">
        <select value={type} onChange={(e) => setType(e.target.value)} aria-label="Cihaz tipi"><option value="">Tüm tipler</option><option value="MINI">Bee Mini</option><option value="PRO">Bee Pro</option><option value="HUB">Bee Hub</option></select>
        <select value={status} onChange={(e) => setStatus(e.target.value)} aria-label="Cihaz durumu"><option value="">Tüm durumlar</option>{['STOCK', 'ACTIVE', 'OFFLINE', 'FAULTY', 'RETIRED'].map((s) => <option key={s} value={s}>{STATUS_TR[s]}</option>)}</select>
        {list && <span style={{ alignSelf: 'center' }}>{list.length} cihaz</span>}
      </div>
      <ErrorBox error={error} />
      <div className="tbl">
        <table className="data">
          <thead><tr><th>Seri no</th><th>Tip</th><th>DevEUI</th><th>Durum</th><th className="r">Pil</th><th>Müşteri</th><th>Son veri</th>{write && <th />}</tr></thead>
          <tbody>{list?.map((d) => (
            <tr key={d.id}><td className="mono">{d.serial}</td><td>{d.type === 'HUB' ? 'Bee Hub' : d.type === 'PRO' ? 'Bee Pro' : 'Bee Mini'}</td><td className="mono">{d.devEui || '—'}</td><td><Pill v={d.status} /></td><td className="r">{d.batteryPct != null ? `%${d.batteryPct}` : '—'}</td>
              <td>{d.customerId ? <Link to={`/panel/musteriler/${d.customerId}`}>{cname(d.customerId) ?? 'Müşteri'}</Link> : '—'}</td><td>{d.lastSeenAt ? new Date(d.lastSeenAt).toLocaleString('tr-TR') : '—'}</td>
              {write && <td><button className="btn small ghost" onClick={() => setEdit(d)}>Düzenle / ata</button></td>}</tr>
          ))}</tbody>
        </table>
        {list && !list.length && <div className="empty">Cihaz bulunamadı.</div>}
        {!list && !error && <Loading />}
      </div>
      {edit && <DeviceModal d={edit} customers={custs ? items(custs) : []} onClose={() => setEdit(null)} onSaved={() => { setEdit(null); reload() }} />}
    </>
  )
}

function DeviceModal({ d, customers, onClose, onSaved }: { d: Device; customers: Customer[]; onClose: () => void; onSaved: () => void }) {
  const { v, bind, set } = useForm(d)
  const [err, setErr] = useState('')
  const body = { serial: v.serial, devEui: v.devEui, type: v.type, firmware: v.firmware, status: v.status, customerId: v.customerId }
  return (
    <Modal title={d.id ? `Cihaz ${d.serial}` : 'Cihaz ekle'} onClose={onClose}>
      <form className="form" onSubmit={(e) => { e.preventDefault(); run(() => (d.id ? api.patch(`/devices/${d.id}`, body) : api.post('/devices', body)), setErr).then((ok) => ok && onSaved()) }}>
        <div className="row3"><Field label="Seri no"><input {...bind('serial')} required disabled={!!d.id} /></Field><Field label="Tip"><select {...bind('type')} disabled={!!d.id}><option value="MINI">Bee Mini</option><option value="PRO">Bee Pro</option><option value="HUB">Bee Hub</option></select></Field><Field label="Yazılım sürümü"><input {...bind('firmware')} /></Field></div>
        <div className="row"><Field label="DevEUI (LoRa kimliği)" hint="16 haneli; hub için boş bırakılabilir"><input {...bind('devEui')} className="mono" maxLength={16} /></Field><Field label="Durum"><select {...bind('status')}>{['STOCK', 'ACTIVE', 'OFFLINE', 'FAULTY', 'RETIRED'].map((s) => <option key={s} value={s}>{STATUS_TR[s]}</option>)}</select></Field></div>
        <Field label="Atandığı müşteri"><select value={v.customerId ?? ''} onChange={(e) => set('customerId', e.target.value || null)}><option value="">Atanmamış (stok)</option>{customers.map((c) => <option key={c.id} value={c.id}>{c.fullName} · {c.barcode}</option>)}</select></Field>
        <ErrorBox error={err} />
        <div className="actions"><button className="btn dark">Kaydet</button><button type="button" className="btn ghost" onClick={onClose}>Vazgeç</button></div>
      </form>
    </Modal>
  )
}

// ---------------- Kullanıcılar ve yetkiler
type UserForm = Omit<User, 'createdAt'> & { password: string }
const blankUser = (): UserForm => ({ id: '', email: '', fullName: '', phone: '', role: 'DEALER', status: 'ACTIVE', permissions: [...DEALER_DEFAULTS], dealerId: null, region: '', password: '' })

export function Users() {
  const { user: me } = useAuth()
  const [role, setRole] = useState('')
  const { data, error, reload } = useData<User[] | Page<User>>('/users?pageSize=200')
  const { data: dealers } = useData<Dealer[] | Page<Dealer>>('/dealers')
  const [edit, setEdit] = useState<UserForm | null>(null)
  const [note, setNote] = useState('')
  const [err, setErr] = useState('')
  const list = data ? items(data).filter((u) => !role || u.role === role) : null
  const dl = dealers ? items(dealers) : []
  return (
    <>
      <div className="topbar"><h1>Kullanıcılar ve yetkiler</h1><div className="sp" /><button className="btn" onClick={() => setEdit(blankUser())}>Yeni kullanıcı</button></div>
      <div className="filters"><select value={role} onChange={(e) => setRole(e.target.value)} aria-label="Rol"><option value="">Tüm roller</option>{(['ADMIN', 'DEALER', 'CUSTOMER'] as Role[]).map((r) => <option key={r} value={r}>{STATUS_TR[r]}</option>)}</select></div>
      <ErrorBox error={error || err} />
      {note && <div className="alert" style={{ marginBottom: 14 }} role="status">{note}</div>}
      <div className="tbl">
        <table className="data">
          <thead><tr><th>Kullanıcı</th><th>Rol</th><th>Bayi</th><th>Yetkiler</th><th>Durum</th><th>Son giriş</th><th /></tr></thead>
          <tbody>{list?.map((u) => (
            <tr key={u.id}>
              <td><b>{u.fullName}</b>{u.id === me?.id && ' (siz)'}<div style={{ fontSize: 13, color: 'var(--muted)' }}>{u.email}</div></td>
              <td>{tr(u.role)}</td><td>{dl.find((d) => d.id === u.dealerId)?.companyName ?? '—'}</td>
              <td>{u.role === 'ADMIN' ? 'Tam yetki' : u.role === 'CUSTOMER' ? 'Yalnız kendi kovanları' : `${u.permissions.length} yetki`}</td>
              <td><Pill v={u.status} /></td><td>{u.lastLoginAt ? new Date(u.lastLoginAt).toLocaleString('tr-TR') : 'Hiç'}</td>
              <td><div className="actions">
                <button className="btn small ghost" onClick={() => setEdit({ ...u, phone: u.phone ?? '', region: u.region ?? '', password: '' })}>Düzenle</button>
                <button className="btn small ghost" onClick={() => confirm(`${u.fullName} için şifre sıfırlansın mı?`) && run(async () => { const r = await api.post<{ temporaryPassword: string }>(`/users/${u.id}/reset-password`); setNote(`${u.email} için geçici şifre: ${r.temporaryPassword} (yalnızca bir kez gösterilir)`) }, setErr)}>Şifre sıfırla</button>
              </div></td>
            </tr>
          ))}</tbody>
        </table>
        {!list && !error && <Loading />}
      </div>
      {edit && <UserModal u={edit} dealers={dl} isSelf={edit.id === me?.id} onClose={() => setEdit(null)} onSaved={(msg) => { setEdit(null); setNote(msg); reload() }} />}
    </>
  )
}

const PERM_GROUPS: [string, Permission[]][] = [
  ['Müşteri', ['customers.read', 'customers.write', 'customers.delete']],
  ['Ödeme', ['payments.read', 'payments.write']],
  ['Cihaz', ['devices.read', 'devices.write']],
  ['Kampanya', ['campaigns.read', 'campaigns.write']],
  ['Yönetim', ['dealers.manage', 'users.manage', 'reports.read', 'messages.read']],
]

function UserModal({ u, dealers, isSelf, onClose, onSaved }: { u: UserForm; dealers: Dealer[]; isSelf: boolean; onClose: () => void; onSaved: (msg: string) => void }) {
  const { v, bind, set } = useForm(u)
  const [err, setErr] = useState('')
  const toggle = (p: Permission) => set('permissions', v.permissions.includes(p) ? v.permissions.filter((x) => x !== p) : [...v.permissions, p])
  const changeRole = (r: Role) => { set('role', r); set('permissions', r === 'ADMIN' ? ALL_PERMISSIONS : r === 'DEALER' ? [...DEALER_DEFAULTS] : []) }
  async function save() {
    if (v.role === 'DEALER' && !v.dealerId) return setErr('Bayi kullanıcısı bir bayiye bağlanmalıdır.')
    const { id, password, lastLoginAt: _l, ...rest } = v
    const body = { ...rest, dealerId: v.role === 'DEALER' ? v.dealerId : null, ...(password ? { password } : {}) }
    await run(async () => {
      if (id) { await api.patch(`/users/${id}`, body); onSaved('Kullanıcı güncellendi.') }
      else { const r = await api.post<User & { temporaryPassword?: string }>('/users', body); onSaved(r.temporaryPassword ? `${r.email} oluşturuldu. Geçici şifre: ${r.temporaryPassword} (yalnızca bir kez gösterilir)` : `${r.email} oluşturuldu.`) }
    }, setErr)
  }
  return (
    <Modal title={u.id ? 'Kullanıcıyı düzenle' : 'Yeni kullanıcı'} onClose={onClose}>
      <form className="form" onSubmit={(e) => { e.preventDefault(); save() }}>
        <div className="row"><Field label="Ad soyad"><input {...bind('fullName')} required /></Field><Field label="E-posta (kullanıcı adı)"><input {...bind('email')} type="email" required disabled={!!u.id} /></Field></div>
        <div className="row"><Field label="Telefon"><input {...bind('phone')} type="tel" /></Field>
          <Field label={u.id ? 'Yeni şifre (değişmeyecekse boş)' : 'Şifre'} hint={u.id ? undefined : 'Boş bırakırsanız geçici şifre üretilir'}><input type="password" {...bind('password')} minLength={8} autoComplete="new-password" /></Field></div>
        <div className="row3">
          <Field label="Rol"><select value={v.role} onChange={(e) => changeRole(e.target.value as Role)} disabled={isSelf || v.role === 'CUSTOMER'}><option value="ADMIN">Sistem yöneticisi</option><option value="DEALER">Bayi / satış temsilcisi</option>{v.role === 'CUSTOMER' && <option value="CUSTOMER">Arıcı (mobil)</option>}</select></Field>
          <Field label="Durum"><select {...bind('status')} disabled={isSelf}><option value="ACTIVE">Aktif</option><option value="SUSPENDED">Askıda</option><option value="INVITED">Davet edildi</option></select></Field>
          <Field label="Sorumlu bölge"><input {...bind('region')} /></Field>
        </div>
        {v.role === 'DEALER' && <Field label="Bağlı olduğu bayi" hint="Kullanıcı yalnızca bu bayinin müşterilerini görür"><select value={v.dealerId ?? ''} onChange={(e) => set('dealerId', e.target.value || null)} required><option value="">Seçin…</option>{dealers.map((d) => <option key={d.id} value={d.id}>{d.companyName} ({d.code})</option>)}</select></Field>}
        {v.role === 'ADMIN' && <div className="alert">Sistem yöneticisi tüm ekranlara ve işlemlere tam yetkilidir.</div>}
        {v.role === 'DEALER' && <div>
          <span style={{ fontWeight: 700, color: 'var(--ink)', fontSize: 14 }}>Yetkiler</span>
          {PERM_GROUPS.map(([g, ps]) => <div key={g} style={{ marginTop: 10 }}><div style={{ fontSize: 12, color: 'var(--muted)', textTransform: 'uppercase', letterSpacing: '.06em', marginBottom: 4 }}>{g}</div>
            <div className="perm-grid">{ps.map((p) => <label key={p} className="check" style={{ fontSize: 14 }}><input type="checkbox" checked={v.permissions.includes(p)} onChange={() => toggle(p)} /> {PERMISSIONS[p]}</label>)}</div></div>)}
          <p className="note">Verilen yetkiden bağımsız olarak bayiler müşteri silemez, abonelik ücretini ve ödeme kayıtlarını değiştiremez; bu işlemler sunucu tarafında yalnızca sistem yöneticisine açıktır.</p>
        </div>}
        <ErrorBox error={err} />
        <div className="actions"><button className="btn dark">Kaydet</button><button type="button" className="btn ghost" onClick={onClose}>Vazgeç</button>
          {u.id && !isSelf && <button type="button" className="btn danger" style={{ marginLeft: 'auto' }} onClick={() => confirm(`${u.fullName} silinsin mi?`) && run(() => api.del(`/users/${u.id}`), setErr).then((ok) => ok && onSaved('Kullanıcı silindi.'))}>Kullanıcıyı sil</button>}</div>
      </form>
    </Modal>
  )
}

// ---------------- Gelen mesajlar ve işlem kaydı
export function Messages() {
  const { data, error, reload } = useData<Message[] | Page<Message>>('/messages')
  const [err, setErr] = useState('')
  const mark = (m: Message, status: Message['status']) => run(() => api.patch(`/messages/${m.id}`, { status }), setErr).then(reload)
  return (
    <>
      <div className="topbar"><h1>Gelen mesajlar</h1></div>
      <ErrorBox error={error || err} />
      {data && items(data).map((m) => (
        <div className="box" key={m.id}>
          <div className="actions" style={{ alignItems: 'center', marginBottom: 8 }}>
            <Pill v={m.kind} /><Pill v={m.status} /><b>{m.name}</b>{m.email && <a href={`mailto:${m.email}`}>{m.email}</a>}{m.phone && <a href={`tel:${m.phone}`}>{m.phone}</a>}
            <span style={{ marginLeft: 'auto', color: 'var(--muted)', fontSize: 13 }}>{new Date(m.createdAt).toLocaleString('tr-TR')}</span>
          </div>
          {m.kind === 'DEMO_REQUEST' && <DemoRequestLine m={m} />}
          <p style={{ whiteSpace: 'pre-wrap', margin: '0 0 10px' }}>{m.message || (m.kind === 'DEMO_REQUEST' ? '' : '—')}</p>
          <div className="actions">
            {m.status === 'NEW' && <button className="btn small" onClick={() => mark(m, 'READ')}>Okundu işaretle</button>}
            {m.status !== 'ARCHIVED' && <button className="btn small ghost" onClick={() => mark(m, 'ARCHIVED')}>Arşivle</button>}
          </div>
        </div>
      ))}
      {data && !items(data).length && <div className="empty">Henüz mesaj yok.</div>}
    </>
  )
}

export function AuditLog() {
  const { data, error } = useData<AuditEntry[] | Page<AuditEntry>>('/admin/audit-log')
  return (
    <>
      <div className="topbar"><h1>İşlem kaydı</h1></div>
      <ErrorBox error={error} />
      <div className="tbl">
        <table className="data">
          <thead><tr><th>Zaman</th><th>Kullanıcı</th><th>İşlem</th><th>Kayıt</th></tr></thead>
          <tbody>{data && items(data).map((a) => <tr key={a.id}><td>{new Date(a.at).toLocaleString('tr-TR')}</td><td>{a.userName}</td><td>{a.action}</td><td className="mono">{a.entity}{a.entityId ? ` · ${a.entityId.slice(0, 8)}` : ''}</td></tr>)}</tbody>
        </table>
        {data && !items(data).length && <div className="empty">Henüz kayıt yok. Panelde yapılan ekleme, güncelleme ve silme işlemleri burada listelenir.</div>}
      </div>
    </>
  )
}

/** Site talep formunun alanları (API bunları mesajın üst düzeyinde döndürür). */
function DemoRequestLine({ m }: { m: Message }) {
  const d = m as unknown as Record<string, string | number | boolean | undefined>
  const type = d.beekeepingType === 'MIGRATORY' ? 'Gezgin' : d.beekeepingType === 'STATIONARY' ? 'Sabit' : '—'
  const pkg = d.packageId === 'UNSURE' || !d.packageId ? 'Emin değil' : String(d.packageId)
  return (
    <p style={{ margin: '0 0 8px' }}>
      <b>{d.city ?? '—'} / {d.district ?? '—'}</b> · {d.hiveCount ?? '—'} kovan · {type} arıcılık · Paket: {pkg} · İletişim: {d.contactMethod === 'WHATSAPP' ? 'WhatsApp' : 'Telefon'}
      {d.source === 'pilot' && ' · Pilot başvurusu'} · Tanıtım izni: {d.marketingConsent ? 'var' : 'yok'}
    </p>
  )
}
