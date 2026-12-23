// Demo modu: backend yokken panelin çalışması için tarayıcıda (localStorage) koşan küçük bir sahte API.
// Yollar ve kurallar docs/API.md ile aynıdır; gerçek güvenlik backend'de uygulanır.
import {
  ALL_PERMISSIONS, AuditEntry, Campaign, Customer, DEALER_DEFAULTS, Dealer, DealerPerformance, Device, Message,
  Payment, Permission, Stats, User, planForHives, planListPrice,
} from './types'

interface Db {
  users: (User & { password: string })[]; dealers: Dealer[]; customers: Customer[]; payments: Payment[]
  campaigns: Campaign[]; devices: Device[]; messages: Message[]; audit: AuditEntry[]
}

const KEY = 'beebak-demo-v3'
export const DEMO_PASSWORD = 'BeeBak!2027'

export class ApiError extends Error {
  constructor(public status: number, message: string) { super(message) }
}

// ---- yardımcılar
let seed = 20261223
const rnd = () => ((seed = (seed * 1664525 + 1013904223) % 4294967296) / 4294967296)
const pick = <T,>(a: T[]) => a[Math.floor(rnd() * a.length)]
const uid = () => (crypto.randomUUID ? crypto.randomUUID() : String(Date.now()) + Math.random().toString(16).slice(2))
const ALPHABET = '23456789ABCDEFGHJKLMNPQRSTUVWXYZ'
const code = (n: number, r = Math.random) => Array.from({ length: n }, () => ALPHABET[Math.floor(r() * ALPHABET.length)]).join('')
const TR_MAP: Record<string, string> = { ı: 'i', İ: 'i', ş: 's', Ş: 's', ğ: 'g', Ğ: 'g', ü: 'u', Ü: 'u', ö: 'o', Ö: 'o', ç: 'c', Ç: 'c' }
const slug = (s: string) => s.replace(/[ıİşŞğĞüÜöÖçÇ]/g, (c) => TR_MAP[c]).toLowerCase().replace(/[^a-z]+/g, '.').replace(/^\.|\.$/g, '')
const today = () => new Date().toISOString().slice(0, 10)
const addMonths = (iso: string, m: number) => { const d = new Date(iso + 'T12:00:00Z'); d.setUTCMonth(d.getUTCMonth() + m); return d.toISOString().slice(0, 10) }
const addYears = (iso: string, y: number) => { const d = new Date(addMonths(iso, 12 * y) + 'T12:00:00Z'); d.setUTCDate(d.getUTCDate() - 1); return d.toISOString().slice(0, 10) }

function buildSeed(): Db {
  seed = 20261223
  const now = new Date().toISOString()
  const dealers: Dealer[] = [
    ['EGE', 'Ege Arıcılık Malzemeleri', 'Murat Demir', 'Muğla', 'Ege'],
    ['KRD', 'Karadeniz Kovan', 'Ayşe Kara', 'Ordu', 'Karadeniz'],
    ['AKD', 'Toros Arı Market', 'Hasan Çelik', 'Adana', 'Akdeniz'],
  ].map(([c, co, n, city, region], i) => ({
    id: `dealer-${i + 1}`, code: `BYI-${c}`, companyName: co, contactName: n, phone: `+90532000010${i}`,
    email: i === 0 ? 'bayi@beebak.com' : `bayi${i + 1}@beebak.com`, city, region, commissionRate: 12, annualTarget: 25,
    status: 'ACTIVE', contractStart: '2027-01-01', contractEnd: '2029-12-31', notes: '', createdAt: now,
  }))

  const users: Db['users'] = [
    { id: 'user-admin', email: 'admin@beebak.com', fullName: 'Sistem Yöneticisi', role: 'ADMIN', status: 'ACTIVE', permissions: ALL_PERMISSIONS, createdAt: now, lastLoginAt: null, password: DEMO_PASSWORD },
    { id: 'user-dealer', email: 'bayi@beebak.com', fullName: 'Murat Demir', role: 'DEALER', status: 'ACTIVE', permissions: DEALER_DEFAULTS, dealerId: 'dealer-1', region: 'Ege', createdAt: now, lastLoginAt: null, password: DEMO_PASSWORD },
    { id: 'user-dealer2', email: 'bayi2@beebak.com', fullName: 'Ayşe Kara', role: 'DEALER', status: 'ACTIVE', permissions: DEALER_DEFAULTS, dealerId: 'dealer-2', region: 'Karadeniz', createdAt: now, lastLoginAt: null, password: DEMO_PASSWORD },
  ]

  const names = ['Ahmet Yıldız', 'Mehmet Aksoy', 'Fatma Şahin', 'Mustafa Koç', 'Emine Aydın', 'Ali Öztürk', 'Hatice Arslan', 'Hüseyin Doğan', 'Zeynep Kılıç', 'İbrahim Aslan', 'Elif Çetin', 'Osman Kaya', 'Yusuf Polat', 'Hacer Güneş', 'Ramazan Bulut', 'Sultan Erdem', 'Kemal Yavuz', 'Meryem Tekin', 'Süleyman Özkan', 'Gülsüm Acar', 'İsmail Korkmaz', 'Havva Şimşek', 'Halil Çakır', 'Sevim Turan']
  const places: [string, string, number, number, number][] = [
    ['Muğla', 'Marmaris', 36.85, 28.27, 0], ['Muğla', 'Milas', 37.31, 27.78, 0], ['Aydın', 'Çine', 37.61, 28.06, 0], ['İzmir', 'Kemalpaşa', 38.43, 27.42, 0],
    ['Ordu', 'Perşembe', 41.06, 37.77, 1], ['Artvin', 'Borçka', 41.36, 41.68, 1], ['Sivas', 'Zara', 39.9, 37.75, 1],
    ['Adana', 'Kozan', 37.45, 35.81, 2], ['Mersin', 'Silifke', 36.38, 33.93, 2], ['Balıkesir', 'Edremit', 39.6, 27.02, 0],
  ]
  const statuses: Customer['accountStatus'][] = ['ACTIVE', 'ACTIVE', 'ACTIVE', 'ACTIVE', 'TRIAL', 'LEAD', 'PAST_DUE', 'ACTIVE', 'SUSPENDED', 'ACTIVE', 'CANCELLED', 'ACTIVE']
  const customers: Customer[] = names.map((fullName, i) => {
    const [city, district, lat, lng, d] = places[i % places.length]
    const hiveCount = [40, 80, 120, 150, 200, 250][i % 6]
    const plan = planForHives(hiveCount)
    const sensor = plan === 'START' ? 3 : plan === 'PRO' ? 10 : 20
    const start = `2027-${String((i % 9) + 1).padStart(2, '0')}-01`
    return {
      id: `cust-${i + 1}`, barcode: `BBK-${code(8, rnd)}`, type: 'INDIVIDUAL', fullName, companyName: null,
      nationalId: String(10000000000 + Math.floor(rnd() * 8.9e10)), taxOffice: null,
      beekeeperRegNo: `AKS-${String(10 + (i % 70)).padStart(2, '0')}-${String(1000 + i * 37).padStart(6, '0')}`,
      associationName: `${city} Arı Yetiştiricileri Birliği`, phone: `+90533${String(1000000 + i * 4711).slice(0, 7)}`,
      email: slug(fullName) + '@example.com',
      address: { line: `${pick(['Çam', 'Kestane', 'Ihlamur', 'Kekik'])} Mah. ${1 + (i % 40)}. Sok. No:${1 + (i % 25)}`, district, city, postalCode: String(10000 + i * 913).slice(0, 5), country: 'TR' },
      location: { lat: +(lat + (rnd() - 0.5) * 0.1).toFixed(4), lng: +(lng + (rnd() - 0.5) * 0.1).toFixed(4) },
      isMigratory: i % 2 === 0, hiveCount, sensorHiveCount: sensor, plan,
      subscriptionFee: planListPrice(plan), currency: 'USD', billingCycle: 'YEARLY',
      paymentMethod: pick(['BANK_TRANSFER', 'CREDIT_CARD', 'DIRECT_DEBIT']), paymentDay: 15, iban: null, invoiceTitle: null,
      accountStatus: statuses[i % statuses.length], contractStart: start, contractEnd: addYears(start, 3), contractYears: 3, autoRenew: true,
      campaignCode: i % 4 === 0 ? 'PILOT2027' : null, dealerId: `dealer-${d + 1}`,
      kvkkConsent: true, marketingConsent: i % 2 === 0, dataSharingConsent: i % 3 === 0, notes: '', userId: null, createdAt: now, updatedAt: now,
    }
  })

  const payments: Payment[] = []
  customers.forEach((c) => {
    if (c.accountStatus === 'LEAD') return
    const first: Payment = { id: uid(), customerId: c.id, period: c.contractStart.slice(0, 7), dueDate: c.contractStart, amount: c.subscriptionFee, currency: c.currency, status: 'PAID', paidAt: c.contractStart, method: c.paymentMethod, reference: `DEK-${code(6, rnd)}`, note: '1. yıl abonelik', createdAt: now }
    if (c.accountStatus === 'TRIAL') { first.status = 'PENDING'; first.paidAt = null; first.reference = '' }
    if (c.accountStatus === 'PAST_DUE' || c.accountStatus === 'SUSPENDED') { first.status = 'OVERDUE'; first.paidAt = null; first.reference = '' }
    payments.push(first)
    if (c.accountStatus === 'ACTIVE') payments.push({ id: uid(), customerId: c.id, period: addMonths(c.contractStart, 12).slice(0, 7), dueDate: addMonths(c.contractStart, 12), amount: c.subscriptionFee, currency: c.currency, status: 'PENDING', paidAt: null, method: null, reference: '', note: '2. yıl abonelik', createdAt: now })
  })

  const campaigns: Campaign[] = [
    { id: 'camp-1', code: 'PILOT2027', name: 'Pilot arıcı indirimi', description: 'İlk 75 pilot arıcıya ilk yıl indirimi', discountType: 'PERCENT', discountValue: 20, validFrom: '2027-01-01', validTo: '2027-12-31', maxUses: 75, usedCount: customers.filter((c) => c.campaignCode === 'PILOT2027').length, active: true },
    { id: 'camp-2', code: 'BIRLIK10', name: 'Arıcı birliği üyeliği', description: 'Birlik üyesi arıcılara', discountType: 'PERCENT', discountValue: 10, validFrom: '2027-01-01', validTo: '2028-12-31', maxUses: 500, usedCount: 0, active: true },
    { id: 'camp-3', code: 'BAHAR2AY', name: 'Bahar kampanyası', description: 'İlk 2 ay ücretsiz', discountType: 'FREE_MONTHS', discountValue: 2, validFrom: '2027-03-01', validTo: '2027-05-31', maxUses: 100, usedCount: 0, active: false },
  ]

  const devices: Device[] = []
  customers.filter((c) => !['LEAD', 'CANCELLED'].includes(c.accountStatus)).forEach((c, ci) => {
    devices.push({ id: uid(), serial: `HUB-${String(100 + ci).padStart(6, '0')}`, devEui: '', type: 'HUB', firmware: '1.0.3', status: 'ACTIVE', batteryPct: 80 + (ci % 20), lastSeenAt: now, customerId: c.id, createdAt: now })
    for (let k = 0; k < Math.min(c.sensorHiveCount, 4); k++) {
      const pro = c.plan !== 'START' && k < 3
      devices.push({ id: uid(), serial: `${pro ? 'PRO' : 'MIN'}-${String(ci * 10 + k + 1000).padStart(6, '0')}`, devEui: `70B3D57ED00${code(5, rnd)}`, type: pro ? 'PRO' : 'MINI', firmware: '1.2.0', status: k === 3 && ci % 5 === 0 ? 'OFFLINE' : 'ACTIVE', batteryPct: 55 + Math.floor(rnd() * 45), lastSeenAt: now, customerId: c.id, createdAt: now })
    }
  })
  for (let k = 0; k < 12; k++) devices.push({ id: uid(), serial: `MIN-${String(9000 + k).padStart(6, '0')}`, devEui: `70B3D57ED00${code(5, rnd)}`, type: 'MINI', firmware: '1.2.0', status: 'STOCK', batteryPct: 100, lastSeenAt: null, customerId: null, createdAt: now })

  const messages: Message[] = [
    { id: uid(), kind: 'CONTACT', name: 'Selim Ertürk', email: 'selim@example.com', topic: 'INVESTOR', message: 'Yatırım turu hakkında görüşmek isterim.', status: 'NEW', createdAt: now },
    { id: uid(), kind: 'DEALER_APPLICATION', name: 'Doğu Arı Market', email: 'dogu@example.com', phone: '+905300000000', message: 'Erzurum ve çevresi için bayilik düşünüyoruz.', payload: { city: 'Erzurum', contactName: 'Nuri Bayram' }, status: 'NEW', createdAt: now },
  ]
  return { users, dealers, customers, payments, campaigns, devices, messages, audit: [] }
}

function load(): Db {
  try {
    const raw = localStorage.getItem(KEY)
    if (raw) return JSON.parse(raw) as Db
  } catch { /* bozuk kayıt: yeniden üret */ }
  const db = buildSeed()
  save(db)
  return db
}
function save(db: Db) { try { localStorage.setItem(KEY, JSON.stringify(db)) } catch { /* özel sekme */ } }
export function resetDemo() { localStorage.removeItem(KEY) }

const strip = ({ password: _p, ...u }: Db['users'][number]): User => u
const can = (u: User, p: Permission) => u.role === 'ADMIN' || u.permissions.includes(p)
function need(u: User, p: Permission) { if (!can(u, p)) throw new ApiError(403, 'Bu işlem için yetkiniz yok') }
function adminOnly(u: User) { if (u.role !== 'ADMIN') throw new ApiError(403, 'Bu işlem yalnızca sistem yöneticisine açıktır') }

function refreshOverdue(db: Db) {
  const t = today()
  db.payments.forEach((p) => { if (p.status === 'PENDING' && p.dueDate < t) p.status = 'OVERDUE' })
}
function decorate(db: Db, c: Customer): Customer {
  const ps = db.payments.filter((p) => p.customerId === c.id)
  return {
    ...c, dealerName: db.dealers.find((d) => d.id === c.dealerId)?.companyName ?? null,
    balance: ps.filter((p) => p.status === 'OVERDUE').reduce((s, p) => s + p.amount, 0),
    lastPaymentAt: ps.filter((p) => p.paidAt).map((p) => p.paidAt!).sort().pop() ?? null,
  }
}
const scope = (db: Db, u: User) => (u.role === 'DEALER' ? db.customers.filter((c) => c.dealerId === u.dealerId) : db.customers)
const yearly = (c: Customer) => (c.billingCycle === 'MONTHLY' ? c.subscriptionFee * 12 : c.subscriptionFee)

function performance(db: Db, dealerId: string): DealerPerformance {
  const d = db.dealers.find((x) => x.id === dealerId)
  if (!d) throw new ApiError(404, 'Bayi bulunamadı')
  const cs = db.customers.filter((c) => c.dealerId === dealerId)
  const ids = new Set(cs.map((c) => c.id))
  const year = today().slice(0, 4)
  const paid = db.payments.filter((p) => ids.has(p.customerId) && p.status === 'PAID')
  const paidYear = paid.filter((p) => p.paidAt?.startsWith(year))
  const collected = (paidYear.length ? paidYear : paid).reduce((s, p) => s + p.amount, 0)
  const months = Array.from({ length: 12 }, (_, i) => `${paidYear.length ? year : '2027'}-${String(i + 1).padStart(2, '0')}`)
  return {
    customerCount: cs.length, activeCount: cs.filter((c) => c.accountStatus === 'ACTIVE').length,
    leadCount: cs.filter((c) => c.accountStatus === 'LEAD').length, trialCount: cs.filter((c) => c.accountStatus === 'TRIAL').length,
    newThisYear: cs.filter((c) => c.contractStart.startsWith(months[0].slice(0, 4))).length, annualTarget: d.annualTarget,
    monthlyRecurring: Math.round(cs.filter((c) => c.accountStatus === 'ACTIVE').reduce((s, c) => s + yearly(c), 0) / 12),
    collectedThisYear: collected, commissionEarned: Math.round((collected * d.commissionRate) / 100), currency: 'USD',
    monthly: months.map((m) => ({ month: m, newCustomers: cs.filter((c) => c.contractStart.startsWith(m)).length, collected: paid.filter((p) => p.paidAt?.startsWith(m)).reduce((s, p) => s + p.amount, 0) })),
  }
}

function stats(db: Db, u: User): Stats {
  const cs = scope(db, u)
  const ids = new Set(cs.map((c) => c.id))
  const ps = db.payments.filter((p) => ids.has(p.customerId))
  const dv = db.devices.filter((d) => u.role === 'ADMIN' || (d.customerId && ids.has(d.customerId)))
  const n = (s: Customer['accountStatus']) => cs.filter((c) => c.accountStatus === s).length
  const arr = cs.filter((c) => c.accountStatus === 'ACTIVE').reduce((s, c) => s + yearly(c), 0)
  const month = today().slice(0, 7)
  const overdue = ps.filter((p) => p.status === 'OVERDUE')
  const group = (f: (c: Customer) => string) => Object.entries(cs.reduce<Record<string, number>>((a, c) => ((a[f(c)] = (a[f(c)] ?? 0) + 1), a), {})).sort((a, b) => b[1] - a[1])
  const months = Array.from({ length: 9 }, (_, i) => `2027-${String(i + 1).padStart(2, '0')}`)
  return {
    customers: { total: cs.length, active: n('ACTIVE'), trial: n('TRIAL'), lead: n('LEAD'), pastDue: n('PAST_DUE'), suspended: n('SUSPENDED'), cancelled: n('CANCELLED') },
    mrr: Math.round(arr / 12), arr, collectedThisMonth: ps.filter((p) => p.paidAt?.startsWith(month)).reduce((s, p) => s + p.amount, 0),
    overdueAmount: overdue.reduce((s, p) => s + p.amount, 0), overdueCount: overdue.length,
    devices: { total: dv.length, active: dv.filter((d) => d.status === 'ACTIVE').length, offline: dv.filter((d) => d.status === 'OFFLINE').length, stock: dv.filter((d) => d.status === 'STOCK').length },
    hives: { total: cs.reduce((s, c) => s + c.sensorHiveCount, 0), alert: Math.round(cs.length / 4) },
    dealers: { total: db.dealers.length, active: db.dealers.filter((d) => d.status === 'ACTIVE').length }, inspectionsThisMonth: cs.length * 3, currency: 'USD',
    growth: months.map((m) => ({ month: m, activeCustomers: cs.filter((c) => c.contractStart.slice(0, 7) <= m && !['LEAD', 'CANCELLED'].includes(c.accountStatus)).length, revenue: ps.filter((p) => p.paidAt?.startsWith(m)).reduce((s, p) => s + p.amount, 0) })),
    byCity: group((c) => c.address.city).map(([city, customers]) => ({ city, customers })),
    byPlan: group((c) => c.plan).map(([plan, customers]) => ({ plan, customers })),
  }
}

const DEALER_LOCKED: (keyof Customer)[] = ['subscriptionFee', 'dealerId', 'currency']

// eslint-disable-next-line @typescript-eslint/no-explicit-any -- sahte API her uç için farklı gövde alır ve döndürür
export async function mockRequest(method: string, path: string, body: any, token: string | null): Promise<any> {
  await new Promise((r) => setTimeout(r, 120))
  const db = load()
  refreshOverdue(db)
  const [pathname, query = ''] = path.split('?')
  const q = new URLSearchParams(query)
  const seg = pathname.split('/').filter(Boolean)
  const is = (m: string, pattern: string) => {
    const p = pattern.split('/').filter(Boolean)
    return m === method && p.length === seg.length && p.every((x, i) => x.startsWith(':') || x === seg[i])
  }
  const log = (u: User, action: string, entity: string, entityId: string) => {
    db.audit.unshift({ id: uid(), userId: u.id, userName: u.fullName, action, entity, entityId, at: new Date().toISOString() })
    db.audit = db.audit.slice(0, 200)
  }
  const done = <T,>(v: T) => { save(db); return v }

  // ---- herkese açık
  if (is('POST', '/auth/login')) {
    const u = db.users.find((x) => x.email.toLowerCase() === String(body.email).trim().toLowerCase())
    if (!u || u.password !== body.password) throw new ApiError(401, 'E-posta veya şifre hatalı')
    if (u.status === 'SUSPENDED') throw new ApiError(403, 'Hesabınız askıya alınmış')
    if (u.role === 'CUSTOMER') throw new ApiError(403, 'Arıcı hesapları mobil uygulamadan giriş yapar')
    u.lastLoginAt = new Date().toISOString()
    return done({ accessToken: `demo.${u.id}`, refreshToken: `demo.${u.id}`, user: strip(u) })
  }
  if (method === 'POST' && seg[0] === 'public') {
    const kind = seg[1] === 'contact' ? 'CONTACT' : seg[1] === 'dealer-application' ? 'DEALER_APPLICATION' : 'PREORDER'
    db.messages.unshift({ id: uid(), kind, name: body.name ?? body.companyName, email: body.email, phone: body.phone, topic: body.topic, message: body.message, payload: body, status: 'NEW', createdAt: new Date().toISOString() })
    return done(null)
  }

  // ---- oturum
  const full = db.users.find((x) => token === `demo.${x.id}`)
  if (!full || full.status === 'SUSPENDED') throw new ApiError(401, 'Oturum süresi doldu')
  const me = strip(full)
  const dealer = me.role === 'DEALER'
  const ownCustomer = (id: string) => {
    const c = db.customers.find((x) => x.id === id)
    if (!c || (dealer && c.dealerId !== me.dealerId)) throw new ApiError(404, 'Müşteri bulunamadı')
    return c
  }

  if (is('GET', '/auth/me')) return me
  if (is('POST', '/auth/change-password')) {
    if (full.password !== body.currentPassword) throw new ApiError(400, 'Mevcut şifre hatalı')
    full.password = body.newPassword
    return done(null)
  }

  // ---- kullanıcılar
  if (seg[0] === 'users') {
    need(me, 'users.manage')
    if (is('GET', '/users')) return db.users.map(strip)
    if (is('POST', '/users')) {
      if (db.users.some((x) => x.email.toLowerCase() === body.email.toLowerCase())) throw new ApiError(409, 'Bu e-posta ile kayıtlı kullanıcı var')
      const temporaryPassword = body.password || `Bb-${code(8)}`
      const u = { id: uid(), status: 'ACTIVE' as const, createdAt: new Date().toISOString(), lastLoginAt: null, ...body, permissions: body.role === 'ADMIN' ? ALL_PERMISSIONS : body.permissions ?? DEALER_DEFAULTS, password: temporaryPassword }
      db.users.push(u); log(me, 'Kullanıcı oluşturdu', 'user', u.id)
      return done({ ...strip(u), temporaryPassword: body.password ? undefined : temporaryPassword })
    }
    const u = db.users.find((x) => x.id === seg[1])
    if (!u) throw new ApiError(404, 'Kullanıcı bulunamadı')
    if (is('PATCH', '/users/:id')) {
      if (u.id === me.id && (body.role && body.role !== 'ADMIN' || body.status === 'SUSPENDED')) throw new ApiError(400, 'Kendi yetkinizi düşüremez veya hesabınızı askıya alamazsınız')
      const { password, ...rest } = body
      Object.assign(u, rest); if (password) u.password = password
      if (u.role === 'ADMIN') u.permissions = ALL_PERMISSIONS
      log(me, 'Kullanıcıyı güncelledi', 'user', u.id); return done(strip(u))
    }
    if (is('DELETE', '/users/:id')) {
      if (u.id === me.id) throw new ApiError(400, 'Kendi hesabınızı silemezsiniz')
      db.users = db.users.filter((x) => x.id !== u.id); log(me, 'Kullanıcıyı sildi', 'user', u.id); return done(null)
    }
    if (is('POST', '/users/:id/reset-password')) { u.password = `Bb-${code(8)}`; log(me, 'Şifre sıfırladı', 'user', u.id); return done({ temporaryPassword: u.password }) }
  }

  // ---- bayiler
  if (seg[0] === 'dealers') {
    if (is('GET', '/dealers/me')) { const d = db.dealers.find((x) => x.id === me.dealerId); if (!d) throw new ApiError(404, 'Bayi kaydı yok'); return d }
    if (is('GET', '/dealers/me/performance')) return performance(db, me.dealerId ?? '')
    if (is('GET', '/dealers')) { if (dealer) return db.dealers.filter((d) => d.id === me.dealerId); return db.dealers }
    need(me, 'dealers.manage')
    if (is('POST', '/dealers')) { const d = { id: uid(), createdAt: new Date().toISOString(), ...body, code: body.code || `BYI-${code(3)}` }; db.dealers.push(d); log(me, 'Bayi ekledi', 'dealer', d.id); return done(d) }
    const d = db.dealers.find((x) => x.id === seg[1])
    if (!d) throw new ApiError(404, 'Bayi bulunamadı')
    if (is('GET', '/dealers/:id/performance')) return performance(db, d.id)
    if (is('PATCH', '/dealers/:id')) { Object.assign(d, body); log(me, 'Bayiyi güncelledi', 'dealer', d.id); return done(d) }
    if (is('DELETE', '/dealers/:id')) {
      if (db.customers.some((c) => c.dealerId === d.id)) throw new ApiError(409, 'Bu bayiye bağlı müşteriler var; önce müşterileri başka bayiye aktarın')
      db.dealers = db.dealers.filter((x) => x.id !== d.id); log(me, 'Bayiyi sildi', 'dealer', d.id); return done(null)
    }
  }

  // ---- müşteriler ve ödemeleri
  if (seg[0] === 'customers') {
    need(me, 'customers.read')
    if (is('GET', '/customers')) {
      let list = scope(db, me)
      const s = (q.get('q') ?? '').toLocaleLowerCase('tr')
      if (s) list = list.filter((c) => [c.fullName, c.barcode, c.phone, c.email, c.address.city, c.beekeeperRegNo].join(' ').toLocaleLowerCase('tr').includes(s))
      for (const [k, f] of [['status', 'accountStatus'], ['plan', 'plan'], ['dealerId', 'dealerId']] as const) if (q.get(k)) list = list.filter((c) => c[f] === q.get(k))
      if (q.get('city')) list = list.filter((c) => c.address.city === q.get('city'))
      return { items: list.map((c) => decorate(db, c)), total: list.length, page: 1, pageSize: list.length }
    }
    if (is('POST', '/customers')) {
      need(me, 'customers.write')
      let barcode = `BBK-${code(8)}`
      while (db.customers.some((c) => c.barcode === barcode)) barcode = `BBK-${code(8)}`
      const now = new Date().toISOString()
      const c: Customer = { ...body, id: uid(), barcode, createdAt: now, updatedAt: now, userId: null }
      if (dealer) { c.dealerId = me.dealerId ?? null; if (!['LEAD', 'TRIAL'].includes(c.accountStatus)) c.accountStatus = 'LEAD' }
      db.customers.unshift(c)
      const camp = db.campaigns.find((x) => x.code === c.campaignCode); if (camp) camp.usedCount++
      log(me, 'Müşteri ekledi', 'customer', c.id); return done(decorate(db, c))
    }
    if (is('GET', '/customers/by-barcode/:b')) { const c = scope(db, me).find((x) => x.barcode === seg[2].toUpperCase()); if (!c) throw new ApiError(404, 'Bu barkodla müşteri bulunamadı'); return decorate(db, c) }
    const c = ownCustomer(seg[1])
    if (is('GET', '/customers/:id')) return decorate(db, c)
    if (is('PATCH', '/customers/:id')) {
      need(me, 'customers.write')
      const { id: _i, barcode: _b, createdAt: _c, balance: _bal, lastPaymentAt: _l, dealerName: _d, ...patch } = body
      if (dealer) {
        DEALER_LOCKED.forEach((k) => delete patch[k])
        if (patch.accountStatus && !(c.accountStatus === 'LEAD' && patch.accountStatus === 'TRIAL')) delete patch.accountStatus
      }
      Object.assign(c, patch, { updatedAt: new Date().toISOString() }); log(me, 'Müşteriyi güncelledi', 'customer', c.id); return done(decorate(db, c))
    }
    if (is('DELETE', '/customers/:id')) {
      need(me, 'customers.delete'); if (dealer) throw new ApiError(403, 'Bayiler müşteri silemez')
      db.customers = db.customers.filter((x) => x.id !== c.id); db.payments = db.payments.filter((p) => p.customerId !== c.id)
      log(me, 'Müşteriyi sildi', 'customer', c.id); return done(null)
    }
    if (is('GET', '/customers/:id/payments')) { need(me, 'payments.read'); return db.payments.filter((p) => p.customerId === c.id).sort((a, b) => b.dueDate.localeCompare(a.dueDate)) }
    if (is('POST', '/customers/:id/payments')) {
      need(me, 'payments.write'); if (dealer) throw new ApiError(403, 'Bayiler ödeme kaydı oluşturamaz')
      const p: Payment = { id: uid(), customerId: c.id, currency: c.currency, reference: '', note: '', paidAt: null, method: null, status: 'PENDING', createdAt: new Date().toISOString(), ...body }
      if (p.status === 'PAID' && !p.paidAt) p.paidAt = today()
      db.payments.push(p); log(me, 'Ödeme kaydı ekledi', 'payment', p.id); return done(p)
    }
    if (is('POST', '/customers/:id/payments/generate')) {
      need(me, 'payments.write'); if (dealer) throw new ApiError(403, 'Bayiler ödeme planı oluşturamaz')
      const step = c.billingCycle === 'MONTHLY' ? 1 : 12
      const created: Payment[] = []
      for (let m = 0; m < c.contractYears * 12; m += step) {
        const dueDate = addMonths(c.contractStart, m); const period = dueDate.slice(0, 7)
        if (db.payments.some((p) => p.customerId === c.id && p.period === period)) continue
        created.push({ id: uid(), customerId: c.id, period, dueDate, amount: c.subscriptionFee, currency: c.currency, status: 'PENDING', paidAt: null, method: null, reference: '', note: 'Sözleşme planı', createdAt: new Date().toISOString() })
      }
      db.payments.push(...created); refreshOverdue(db); log(me, 'Ödeme planı üretti', 'customer', c.id); return done(created)
    }
    if (is('POST', '/customers/:id/mobile-account')) {
      adminOnly(me)
      if (!c.email) throw new ApiError(400, 'Önce müşteriye e-posta adresi girin')
      if (db.users.some((x) => x.email.toLowerCase() === c.email.toLowerCase())) throw new ApiError(409, 'Bu e-posta ile kayıtlı kullanıcı var')
      const temporaryPassword = `Bb-${code(8)}`
      const nu = { id: uid(), email: c.email, fullName: c.fullName, phone: c.phone, role: 'CUSTOMER' as const, status: 'ACTIVE' as const, permissions: [], customerId: c.id, createdAt: new Date().toISOString(), lastLoginAt: null, password: temporaryPassword }
      db.users.push(nu); c.userId = nu.id; log(me, 'Mobil hesap açtı', 'customer', c.id)
      return done({ email: c.email, temporaryPassword })
    }
    if (is('GET', '/customers/:id/devices')) { need(me, 'devices.read'); return db.devices.filter((d) => d.customerId === c.id) }
  }

  if (seg[0] === 'payments') {
    need(me, 'payments.read')
    const ids = new Set(scope(db, me).map((c) => c.id))
    if (is('GET', '/payments')) {
      let list = db.payments.filter((p) => ids.has(p.customerId))
      if (q.get('status')) list = list.filter((p) => p.status === q.get('status'))
      const name = (id: string) => db.customers.find((c) => c.id === id)?.fullName ?? ''
      list = list.map((p) => ({ ...p, customerName: name(p.customerId) })).sort((a, b) => b.dueDate.localeCompare(a.dueDate))
      return { items: list, total: list.length, page: 1, pageSize: list.length }
    }
    need(me, 'payments.write'); if (dealer) throw new ApiError(403, 'Bayiler ödeme kaydını değiştiremez')
    const p = db.payments.find((x) => x.id === seg[1] && ids.has(x.customerId))
    if (!p) throw new ApiError(404, 'Ödeme bulunamadı')
    if (is('PATCH', '/payments/:id')) {
      Object.assign(p, body); if (p.status === 'PAID' && !p.paidAt) p.paidAt = today(); if (p.status !== 'PAID') p.paidAt = null
      const c = db.customers.find((x) => x.id === p.customerId)
      if (c && p.status === 'PAID' && c.accountStatus === 'PAST_DUE' && !db.payments.some((x) => x.customerId === c.id && x.status === 'OVERDUE')) c.accountStatus = 'ACTIVE'
      log(me, `Ödemeyi güncelledi (${p.status})`, 'payment', p.id); return done(p)
    }
    if (is('DELETE', '/payments/:id')) { db.payments = db.payments.filter((x) => x.id !== p.id); log(me, 'Ödemeyi sildi', 'payment', p.id); return done(null) }
  }

  // ---- kampanyalar
  if (seg[0] === 'campaigns') {
    need(me, 'campaigns.read')
    if (is('GET', '/campaigns')) return db.campaigns
    if (is('GET', '/campaigns/validate/:code')) {
      const c = db.campaigns.find((x) => x.code === seg[2].toUpperCase())
      const t = today()
      if (!c || !c.active || c.validFrom > t || c.validTo < t || c.usedCount >= c.maxUses) throw new ApiError(404, 'Kampanya kodu geçersiz veya süresi dolmuş')
      return c
    }
    need(me, 'campaigns.write')
    if (is('POST', '/campaigns')) {
      const code_ = String(body.code).toUpperCase()
      if (db.campaigns.some((x) => x.code === code_)) throw new ApiError(409, 'Bu kod zaten kullanılıyor')
      const c = { id: uid(), usedCount: 0, ...body, code: code_ }; db.campaigns.push(c); log(me, 'Kampanya tanımladı', 'campaign', c.id); return done(c)
    }
    const c = db.campaigns.find((x) => x.id === seg[1]); if (!c) throw new ApiError(404, 'Kampanya bulunamadı')
    if (is('PATCH', '/campaigns/:id')) { Object.assign(c, body); return done(c) }
    if (is('DELETE', '/campaigns/:id')) { db.campaigns = db.campaigns.filter((x) => x.id !== c.id); return done(null) }
  }

  // ---- cihazlar
  if (seg[0] === 'devices') {
    need(me, 'devices.read')
    const ids = new Set(scope(db, me).map((c) => c.id))
    if (is('GET', '/devices')) return db.devices.filter((d) => (!dealer || (d.customerId && ids.has(d.customerId))) && (!q.get('customerId') || d.customerId === q.get('customerId')))
    need(me, 'devices.write'); if (dealer) throw new ApiError(403, 'Bayiler cihaz kaydını değiştiremez')
    if (is('POST', '/devices')) {
      if (db.devices.some((d) => d.serial === body.serial)) throw new ApiError(409, 'Bu seri numarası kayıtlı')
      const d: Device = { id: uid(), status: 'STOCK', batteryPct: 100, lastSeenAt: null, customerId: null, createdAt: new Date().toISOString(), firmware: '1.2.0', devEui: '', ...body }
      db.devices.unshift(d); log(me, 'Cihaz ekledi', 'device', d.id); return done(d)
    }
    const d = db.devices.find((x) => x.id === seg[1]); if (!d) throw new ApiError(404, 'Cihaz bulunamadı')
    if (is('PATCH', '/devices/:id')) {
      Object.assign(d, body)
      if (d.customerId && d.status === 'STOCK') d.status = 'ACTIVE'
      if (!d.customerId && d.status === 'ACTIVE') d.status = 'STOCK'
      log(me, 'Cihazı güncelledi', 'device', d.id); return done(d)
    }
    if (is('DELETE', '/devices/:id')) { db.devices = db.devices.filter((x) => x.id !== d.id); return done(null) }
  }

  // ---- mesajlar, rapor, denetim
  if (seg[0] === 'messages') {
    need(me, 'messages.read')
    if (is('GET', '/messages')) return db.messages
    const m = db.messages.find((x) => x.id === seg[1]); if (!m) throw new ApiError(404, 'Mesaj bulunamadı')
    if (is('PATCH', '/messages/:id')) { Object.assign(m, body); return done(m) }
  }
  if (is('GET', '/admin/stats')) { if (!dealer) need(me, 'reports.read'); return stats(db, me) }
  if (is('GET', '/admin/audit-log')) { adminOnly(me); return db.audit }

  throw new ApiError(404, `Uç nokta bulunamadı: ${method} ${pathname}`)
}
