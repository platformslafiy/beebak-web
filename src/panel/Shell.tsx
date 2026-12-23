import { FormEvent, useEffect, useState } from 'react'
import { Link, NavLink, Navigate, Outlet, useLocation } from 'react-router-dom'
import { DEMO } from './api'
import { DEMO_PASSWORD, resetDemo } from './mock'
import { Dealer, DealerPerformance, Permission, Stats } from './types'
import { ErrorBox, money, Pill, useAuth, useData } from './ui'

export function Login() {
  const { user, login } = useAuth()
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [error, setError] = useState('')
  const [busy, setBusy] = useState(false)
  if (user) return <Navigate to="/panel" replace />
  async function submit(e: FormEvent) {
    e.preventDefault()
    setBusy(true); setError('')
    try { await login(email, password) } catch (err) { setError((err as Error).message) } finally { setBusy(false) }
  }
  return (
    <div className="login">
      <div className="login-art">
        <h2>Arıcının yapay zekâ destekli yardımcısı</h2>
        <p>Yönetici ve bayi paneli</p>
      </div>
      <div className="login-form">
        <form className="form" onSubmit={submit}>
          <Link to="/"><img src="/img/logo.png" alt="BeeBak" style={{ width: 220 }} /></Link>
          <h1 style={{ fontSize: 26 }}>Panel girişi</h1>
          <label className="field"><span>E-posta</span><input type="email" value={email} onChange={(e) => setEmail(e.target.value)} required autoComplete="username" /></label>
          <label className="field"><span>Şifre</span><input type="password" value={password} onChange={(e) => setPassword(e.target.value)} required autoComplete="current-password" /></label>
          <ErrorBox error={error} />
          <button className="btn dark" disabled={busy}>{busy ? 'Giriş yapılıyor…' : 'Giriş yap'}</button>
          {DEMO && (
            <div className="alert warn">
              <b>Demo modu.</b> Backend henüz bağlı değil; veriler yalnızca bu tarayıcıda tutulur.
              <div className="actions" style={{ marginTop: 10 }}>
                <button type="button" className="btn small" onClick={() => { setEmail('admin@beebak.com'); setPassword(DEMO_PASSWORD) }}>Yönetici olarak doldur</button>
                <button type="button" className="btn small" onClick={() => { setEmail('bayi@beebak.com'); setPassword(DEMO_PASSWORD) }}>Bayi olarak doldur</button>
              </div>
            </div>
          )}
          <p style={{ fontSize: 14 }}>Şifrenizi mi unuttunuz? <a href="mailto:info@beebak.com">info@beebak.com</a></p>
        </form>
      </div>
    </div>
  )
}

interface NavItem { to: string; label: string; perm?: Permission; admin?: boolean; dealer?: boolean; end?: boolean }
const NAV: { group: string; items: NavItem[] }[] = [
  { group: 'Genel', items: [
    { to: '/panel', label: 'Özet', end: true },
    { to: '/panel/bayim', label: 'Bayilik ekranım', dealer: true },
  ] },
  { group: 'Satış', items: [
    { to: '/panel/musteriler', label: 'Müşteriler', perm: 'customers.read' },
    { to: '/panel/odemeler', label: 'Ödemeler', perm: 'payments.read' },
    { to: '/panel/kampanyalar', label: 'Kampanyalar', perm: 'campaigns.read' },
    { to: '/panel/cihazlar', label: 'Cihazlar', perm: 'devices.read' },
  ] },
  { group: 'Yönetim', items: [
    { to: '/panel/bayiler', label: 'Bayiler', perm: 'dealers.manage' },
    { to: '/panel/kullanicilar', label: 'Kullanıcılar ve yetkiler', perm: 'users.manage' },
    { to: '/panel/mesajlar', label: 'Gelen mesajlar', perm: 'messages.read' },
    { to: '/panel/islem-kaydi', label: 'İşlem kaydı', admin: true },
  ] },
]

export function PanelLayout() {
  const { user, loading, logout, can, isAdmin } = useAuth()
  const [open, setOpen] = useState(false)
  const { pathname } = useLocation()
  useEffect(() => setOpen(false), [pathname])
  if (loading) return <div className="empty">Yükleniyor…</div>
  if (!user) return <Navigate to="/panel/giris" replace />
  const visible = (i: NavItem) => (!i.perm || can(i.perm)) && (!i.admin || isAdmin) && (!i.dealer || user.role === 'DEALER')
  return (
    <div className="panel">
      <aside className={'side' + (open ? ' open' : '')}>
        <Link to="/" className="brand">Bee<span>Bak</span></Link>
        <nav>
          {NAV.map((g) => {
            const list = g.items.filter(visible)
            return list.length ? (
              <div key={g.group}>
                <div className="grp">{g.group}</div>
                {list.map((i) => <NavLink key={i.to} to={i.to} end={i.end}>{i.label}</NavLink>)}
              </div>
            ) : null
          })}
        </nav>
        <div className="me">
          <b>{user.fullName}</b>
          {user.role === 'ADMIN' ? 'Sistem yöneticisi' : 'Bayi / satış temsilcisi'}
          <button onClick={logout}>Çıkış yap</button>
        </div>
      </aside>
      <div className="main">
        <button className="btn small ghost side-toggle" onClick={() => setOpen(!open)} style={{ marginBottom: 12 }}>Menü</button>
        {DEMO && (
          <div className="demo-flag">
            <b>Demo modu:</b> veriler örnektir ve yalnızca bu tarayıcıda saklanır. Backend bağlandığında gerçek veriler görünür.{' '}
            <button className="btn small ghost" onClick={() => { resetDemo(); location.reload() }}>Demo verisini sıfırla</button>
          </div>
        )}
        <Outlet />
      </div>
    </div>
  )
}

export function Guard({ perm, admin, children }: { perm?: Permission; admin?: boolean; children: JSX.Element }) {
  const { can, isAdmin } = useAuth()
  if ((perm && !can(perm)) || (admin && !isAdmin)) return <div className="box"><h2>Yetkiniz yok</h2><p>Bu ekran yalnızca yetkili kullanıcılara açıktır.</p></div>
  return children
}

function Bars({ data }: { data: { label: string; value: number }[] }) {
  const max = Math.max(1, ...data.map((d) => d.value))
  return (
    <div className="bars" style={{ marginBottom: 26, marginTop: 20 }}>
      {data.map((d) => <div key={d.label} style={{ height: `${(d.value / max) * 100}%` }} title={`${d.label}: ${d.value}`}><i>{d.value || ''}</i><span>{d.label}</span></div>)}
    </div>
  )
}

export function Dashboard() {
  const { user, isAdmin } = useAuth()
  const { data: s, error } = useData<Stats>('/admin/stats')
  if (error) return <ErrorBox error={error} />
  if (!s) return <div className="empty">Yükleniyor…</div>
  const maxCity = Math.max(1, ...s.byCity.map((c) => c.customers))
  return (
    <>
      <div className="topbar"><h1>Merhaba, {user?.fullName.split(' ')[0]}</h1><div className="sp" /><Link className="btn" to="/panel/musteriler/yeni">Yeni müşteri</Link></div>
      <div className="stats">
        <div className="stat"><span>Aktif abone</span><b>{s.customers.active}</b><small>{s.customers.total} kayıtlı müşteri</small></div>
        <div className="stat"><span>Yıllık yinelenen gelir</span><b>{money(s.arr)}</b><small>Aylık {money(s.mrr)}</small></div>
        <div className="stat"><span>Gecikmiş tahsilat</span><b style={{ color: s.overdueAmount ? 'var(--danger)' : undefined }}>{money(s.overdueAmount)}</b><small>{s.overdueCount} ödeme</small></div>
        <div className="stat"><span>Sahadaki cihaz</span><b>{s.devices.active}</b><small>{s.devices.offline} çevrimdışı{isAdmin ? ` · ${s.devices.stock} stokta` : ''}</small></div>
      </div>
      <div className="grid-2">
        <div className="box"><h2>Aktif müşteri sayısı (aylık)</h2><Bars data={s.growth.map((g) => ({ label: g.month.slice(5), value: g.activeCustomers }))} /></div>
        <div className="box">
          <h2>Müşteri durumu</h2>
          {([['ACTIVE', s.customers.active], ['TRIAL', s.customers.trial], ['LEAD', s.customers.lead], ['PAST_DUE', s.customers.pastDue], ['SUSPENDED', s.customers.suspended], ['CANCELLED', s.customers.cancelled]] as const).map(([k, n]) => (
            <div key={k} style={{ display: 'flex', justifyContent: 'space-between', padding: '7px 0', borderBottom: '1px solid var(--line)' }}>
              <Link to={`/panel/musteriler?durum=${k}`} style={{ textDecoration: 'none' }}><Pill v={k} /></Link><b className="num">{n}</b>
            </div>
          ))}
        </div>
        <div className="box"><h2>İllere göre müşteriler</h2>{s.byCity.slice(0, 8).map((c) => <div className="hbar" key={c.city}><span>{c.city}</span><i style={{ width: `${(c.customers / maxCity) * 100}%` }} /><b className="num">{c.customers}</b></div>)}</div>
        <div className="box">
          <h2>Saha özeti</h2>
          <div className="hbar" style={{ gridTemplateColumns: '1fr auto' }}><span>Sensörlü kovan</span><b className="num">{s.hives.total}</b></div>
          <div className="hbar" style={{ gridTemplateColumns: '1fr auto' }}><span>Uyarı veren kovan</span><b className="num">{s.hives.alert}</b></div>
          <div className="hbar" style={{ gridTemplateColumns: '1fr auto' }}><span>Bu ay AI fotoğraf muayenesi</span><b className="num">{s.inspectionsThisMonth}</b></div>
          {s.byPlan.map((p) => <div key={p.plan} className="hbar" style={{ gridTemplateColumns: '1fr auto' }}><span>{p.plan === 'PRO' ? 'Pro' : 'Mini'} plan</span><b className="num">{p.customers}</b></div>)}
          {isAdmin && <div className="hbar" style={{ gridTemplateColumns: '1fr auto' }}><span>Aktif bayi</span><b className="num">{s.dealers.active}</b></div>}
        </div>
      </div>
    </>
  )
}

/** Bayilik ekranı: satış temsilcisinin kendi hedef, komisyon ve müşteri özeti */
export function DealerHome() {
  const { data: d, error } = useData<Dealer>('/dealers/me')
  const { data: p } = useData<DealerPerformance>('/dealers/me/performance')
  if (error) return <ErrorBox error={error} />
  if (!d || !p) return <div className="empty">Yükleniyor…</div>
  const pct = Math.min(100, Math.round((p.newThisYear / Math.max(1, p.annualTarget)) * 100))
  return (
    <>
      <div className="topbar"><h1>{d.companyName}</h1><Pill v={d.status} /><div className="sp" /><Link className="btn" to="/panel/musteriler/yeni">Yeni müşteri adayı</Link></div>
      <div className="stats">
        <div className="stat"><span>Müşterilerim</span><b>{p.customerCount}</b><small>{p.activeCount} aktif · {p.trialCount} deneme · {p.leadCount} aday</small></div>
        <div className="stat"><span>Yıllık hedef</span><b>{p.newThisYear} / {p.annualTarget}</b><small>%{pct} tamamlandı</small></div>
        <div className="stat"><span>Tahsil edilen</span><b>{money(p.collectedThisYear)}</b><small>müşterilerimden</small></div>
        <div className="stat"><span>Komisyon hak edişi</span><b>{money(p.commissionEarned)}</b><small>%{d.commissionRate} oranla</small></div>
      </div>
      <div className="grid-2">
        <div className="box">
          <h2>Hedefe ilerleme</h2>
          <div style={{ background: '#e8eeea', borderRadius: 8, height: 18, overflow: 'hidden' }}><div style={{ width: `${pct}%`, background: 'var(--gold-deep)', height: '100%' }} /></div>
          <p style={{ marginTop: 10 }}>Bu yıl {p.newThisYear} yeni arıcı kazandınız. Hedefinize {Math.max(0, p.annualTarget - p.newThisYear)} arıcı kaldı.</p>
          <h2 style={{ marginTop: 20 }}>Aylık yeni müşteri</h2>
          <Bars data={p.monthly.map((m) => ({ label: m.month.slice(5), value: m.newCustomers }))} />
        </div>
        <div className="box">
          <h2>Bayilik bilgileri</h2>
          <ul className="spec">
            <li><span>Bayi kodu</span><span className="mono">{d.code}</span></li>
            <li><span>Yetkili</span><span>{d.contactName}</span></li>
            <li><span>Bölge</span><span>{d.region} · {d.city}</span></li>
            <li><span>Sözleşme</span><span>{d.contractStart} – {d.contractEnd}</span></li>
            <li><span>Komisyon oranı</span><span>%{d.commissionRate}</span></li>
          </ul>
          <p className="note">Bayi hesabı ile müşteri adayı ekleyebilir, kendi müşterilerinizi ve ödeme durumlarını görebilirsiniz. Abonelik ücreti, ödeme kaydı, hesap statüsü ve silme işlemleri yalnızca sistem yöneticisi tarafından yapılır.</p>
        </div>
      </div>
    </>
  )
}
