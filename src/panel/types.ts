import { PACKAGES, pkgForHives } from '../site/data/config'
// docs/API.md sözleşmesindeki tipler (beebak-be ile aynı)

export type Role = 'ADMIN' | 'DEALER' | 'CUSTOMER'
export type UserStatus = 'ACTIVE' | 'SUSPENDED' | 'INVITED'

export const PERMISSIONS = {
  'customers.read': 'Müşterileri görüntüle',
  'customers.write': 'Müşteri ekle / düzenle',
  'customers.delete': 'Müşteri sil',
  'payments.read': 'Ödemeleri görüntüle',
  'payments.write': 'Ödeme kaydet / düzenle',
  'devices.read': 'Cihazları görüntüle',
  'devices.write': 'Cihaz ekle / ata',
  'campaigns.read': 'Kampanyaları görüntüle',
  'campaigns.write': 'Kampanya tanımla',
  'dealers.manage': 'Bayileri yönet',
  'users.manage': 'Kullanıcıları yönet',
  'reports.read': 'Raporları görüntüle',
  'messages.read': 'Gelen mesajları görüntüle',
} as const
export type Permission = keyof typeof PERMISSIONS
export const ALL_PERMISSIONS = Object.keys(PERMISSIONS) as Permission[]
export const DEALER_DEFAULTS: Permission[] = ['customers.read', 'customers.write', 'payments.read', 'campaigns.read', 'devices.read']

export interface User {
  id: string; email: string; fullName: string; phone?: string; role: Role; status: UserStatus
  permissions: Permission[]; dealerId?: string | null; customerId?: string | null; region?: string
  lastLoginAt?: string | null; createdAt: string
}

export interface Dealer {
  id: string; code: string; companyName: string; contactName: string; phone: string; email: string
  city: string; region: string; commissionRate: number; annualTarget: number; status: 'ACTIVE' | 'PASSIVE'
  contractStart: string; contractEnd: string; notes: string; createdAt: string
}

export interface DealerPerformance {
  customerCount: number; activeCount: number; leadCount: number; trialCount: number; newThisYear: number
  annualTarget: number; monthlyRecurring: number; collectedThisYear: number; commissionEarned: number
  currency: string; monthly: { month: string; newCustomers: number; collected: number }[]
}

export type AccountStatus = 'LEAD' | 'TRIAL' | 'ACTIVE' | 'PAST_DUE' | 'SUSPENDED' | 'CANCELLED'
export type Plan = 'START' | 'PRO' | 'ELITE'
export const PLANS: Plan[] = ['START', 'PRO', 'ELITE']
/** Paket adı ve yıllık liste fiyatı sitenin merkezi yapılandırmasından gelir (tek kaynak). */
export const planName = (p: Plan | string) => PACKAGES.find((x) => x.id === p)?.name.replace('BeeBak ', '') ?? String(p)
export const planListPrice = (p: Plan, cycle: 'MONTHLY' | 'YEARLY' = 'YEARLY') => {
  const yearly = PACKAGES.find((x) => x.id === p)?.priceYear ?? 0
  return cycle === 'YEARLY' ? yearly : Math.round((yearly / 12) * 100) / 100
}
export const planOption = (p: Plan) => { const k = PACKAGES.find((x) => x.id === p)!; return `${k.name.replace('BeeBak ', '')} · ${k.audience} · ${k.sensors} sensör, ${k.scales} tartı` }
export { pkgForHives as planForHives }

export interface Customer {
  id: string; barcode: string; type: 'INDIVIDUAL' | 'COMPANY'; fullName: string; companyName: string | null
  nationalId: string; taxOffice: string | null; beekeeperRegNo: string; associationName: string
  phone: string; email: string
  address: { line: string; district: string; city: string; postalCode: string; country: string }
  location: { lat: number | null; lng: number | null }
  isMigratory: boolean; hiveCount: number; sensorHiveCount: number
  plan: Plan; subscriptionFee: number; currency: 'USD' | 'TRY'; billingCycle: 'MONTHLY' | 'YEARLY'
  paymentMethod: 'CREDIT_CARD' | 'BANK_TRANSFER' | 'CASH' | 'DIRECT_DEBIT'; paymentDay: number
  iban: string | null; invoiceTitle: string | null
  accountStatus: AccountStatus; contractStart: string; contractEnd: string; contractYears: number; autoRenew: boolean
  campaignCode: string | null; dealerId: string | null; dealerName?: string | null
  kvkkConsent: boolean; marketingConsent: boolean; dataSharingConsent: boolean; notes: string
  balance?: number; lastPaymentAt?: string | null; userId?: string | null; createdAt: string; updatedAt: string
}

export type PaymentStatus = 'PENDING' | 'PAID' | 'OVERDUE' | 'REFUNDED' | 'CANCELLED'
export interface Payment {
  id: string; customerId: string; customerName?: string; period: string; dueDate: string; amount: number
  currency: string; status: PaymentStatus; paidAt: string | null; method: string | null; reference: string; note: string; createdAt: string
}

export interface Campaign {
  id: string; code: string; name: string; description: string; discountType: 'PERCENT' | 'AMOUNT' | 'FREE_MONTHS'
  discountValue: number; validFrom: string; validTo: string; maxUses: number; usedCount: number; active: boolean
}

export interface Device {
  id: string; serial: string; devEui: string; type: 'MINI' | 'PRO' | 'HUB'; firmware: string
  status: 'STOCK' | 'ACTIVE' | 'OFFLINE' | 'FAULTY' | 'RETIRED'; batteryPct: number | null; lastSeenAt: string | null
  customerId: string | null; apiaryId?: string | null; hiveId?: string | null; createdAt: string
}

export interface Message {
  id: string; kind: 'CONTACT' | 'DEALER_APPLICATION' | 'PREORDER' | 'DEMO_REQUEST'; name: string; email?: string | null; phone?: string
  topic?: string; message?: string; payload?: Record<string, unknown>; status: 'NEW' | 'READ' | 'ARCHIVED'; createdAt: string
}

export interface AuditEntry { id: string; userId: string; userName: string; action: string; entity: string; entityId: string; at: string }

export interface Stats {
  customers: { total: number; active: number; trial: number; lead: number; pastDue: number; suspended: number; cancelled: number }
  mrr: number; arr: number; collectedThisMonth: number; overdueAmount: number; overdueCount: number
  devices: { total: number; active: number; offline: number; stock: number }
  hives: { total: number; alert: number }; dealers: { total: number; active: number }
  inspectionsThisMonth: number; currency: string
  growth: { month: string; activeCustomers: number; revenue: number }[]
  byCity: { city: string; customers: number }[]; byPlan: { plan: string; customers: number }[]
}

export interface Page<T> { items: T[]; total: number; page: number; pageSize: number }

export const STATUS_TR: Record<string, string> = {
  LEAD: 'Aday', TRIAL: 'Deneme', ACTIVE: 'Aktif', PAST_DUE: 'Ödeme gecikmiş', SUSPENDED: 'Askıda', CANCELLED: 'İptal',
  PENDING: 'Bekliyor', PAID: 'Ödendi', OVERDUE: 'Gecikmiş', REFUNDED: 'İade', PASSIVE: 'Pasif', INVITED: 'Davet edildi',
  STOCK: 'Stokta', OFFLINE: 'Çevrimdışı', FAULTY: 'Arızalı', RETIRED: 'Kullanım dışı',
  NEW: 'Yeni', READ: 'Okundu', ARCHIVED: 'Arşiv',
  ADMIN: 'Sistem yöneticisi', DEALER: 'Bayi / satış temsilcisi', CUSTOMER: 'Arıcı (mobil)',
  CREDIT_CARD: 'Kredi kartı', BANK_TRANSFER: 'Havale / EFT', CASH: 'Nakit', DIRECT_DEBIT: 'Otomatik ödeme',
  MONTHLY: 'Aylık', YEARLY: 'Yıllık', INDIVIDUAL: 'Bireysel', COMPANY: 'Kurumsal',
  CONTACT: 'İletişim', DEALER_APPLICATION: 'Bayilik başvurusu', PREORDER: 'Ön sipariş', DEMO_REQUEST: 'Görüşme talebi',
}
export const STATUS_TONE: Record<string, string> = {
  ACTIVE: 'ok', PAID: 'ok', TRIAL: 'info', LEAD: 'info', NEW: 'info', PENDING: 'warn', PAST_DUE: 'bad', OVERDUE: 'bad',
  SUSPENDED: 'warn', CANCELLED: '', OFFLINE: 'bad', FAULTY: 'bad', STOCK: '', INVITED: 'info',
}
