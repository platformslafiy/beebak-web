import { Assumptions } from '../data/config'

export interface CalcInput {
  hives: number
  /** Kovan başına yıllık bal, kg */
  yieldPerHive: number
  /** Balın kg satış fiyatı, USD */
  pricePerKg: number
  /** Yıllık koloni kaybı, kovan sayısının yüzdesi */
  lossPct: number
  /** Yıllık abonelik, USD */
  fee: number
  includeMarket: boolean
  a: Assumptions
}

export interface CalcResult {
  production: number
  extraHoneyKg: number
  extraHoney: number
  lostColonies: number
  savedColonies: number
  preventedLoss: number
  feed: number
  laborHours: number
  labor: number
  premiumKg: number
  premium: number
  /** Ek bal + daha iyi satış fiyatı */
  extraIncome: number
  /** Önlenen kayıp + yem + işçilik */
  costAdvantage: number
  total: number
  fee: number
  netEconomic: number
  netCash: number
  /** fee 0 ise null */
  roiEconomic: number | null
  roiCash: number | null
}

const num = (v: number, min = 0, max = Number.POSITIVE_INFINITY) => (Number.isFinite(v) ? Math.min(max, Math.max(min, v)) : min)
const pct = (v: number) => num(v, 0, 100) / 100

/**
 * BeeBak kazanç hesabı. Kurallar:
 * - Ek bal yalnızca bir kez sayılır ve satış fiyatının tamamı değil, ek masraflar düşüldükten sonraki payı alınır.
 * - Kurtarılan koloni yalnızca yenileme maliyetiyle değerlenir; o koloninin balı ayrıca eklenmez.
 * - Daha iyi fiyatla satış yalnızca mevcut üretime uygulanır ve mevcut üretimi aşamaz.
 * - Önlenen kayıp, gerçek kayıptan fazla olamaz.
 * - İşçilik tasarrufu nakit değildir; net nakit kazançtan düşülür.
 * - Sonuç eksi çıkabilir; hiçbir değer yukarı zorlanmaz.
 */
export function calculate(i: CalcInput): CalcResult {
  const hives = Math.floor(num(i.hives, 0, 100000))
  const yieldPerHive = num(i.yieldPerHive, 0, 500)
  const price = num(i.pricePerKg, 0, 10000)
  const fee = num(i.fee)
  const a = i.a

  const production = hives * yieldPerHive
  const extraHoneyKg = production * pct(a.yieldIncreasePct)
  const extraHoney = extraHoneyKg * price * pct(a.marginSharePct)

  const lostColonies = hives * pct(i.lossPct)
  const savedColonies = Math.min(lostColonies, lostColonies * pct(a.preventableLossPct))
  const preventedLoss = savedColonies * num(a.replacementCost)

  const feed = hives * num(a.feedSavingPerHive)
  const laborHours = hives * num(a.laborHoursPerHive)
  const labor = laborHours * num(a.laborHourValue)

  const premiumKg = i.includeMarket ? Math.min(production, production * pct(a.premiumSharePct)) : 0
  const premium = premiumKg * num(a.premiumMarginPerKg)

  const extraIncome = extraHoney + premium
  const costAdvantage = preventedLoss + feed + labor
  const total = extraIncome + costAdvantage
  const netEconomic = total - fee
  const netCash = total - labor - fee

  return {
    production, extraHoneyKg, extraHoney, lostColonies, savedColonies, preventedLoss, feed, laborHours, labor,
    premiumKg, premium, extraIncome, costAdvantage, total, fee, netEconomic, netCash,
    roiEconomic: fee > 0 ? netEconomic / fee : null,
    roiCash: fee > 0 ? netCash / fee : null,
  }
}

/** 1234.5 → "1.235" (tr-TR, kuruşsuz) */
export const fmtInt = (n: number) => new Intl.NumberFormat('tr-TR', { maximumFractionDigits: 0 }).format(Math.round(n))
export const fmtDec = (n: number, d = 2) => new Intl.NumberFormat('tr-TR', { minimumFractionDigits: d, maximumFractionDigits: d }).format(n)
/** Para: USD için "$2.676", TL için "96.336 TL"; eksi değerlerde "−$120" */
export function fmtMoney(usd: number, currency: 'USD' | 'TRY' = 'USD', rate = 1, digits = 0) {
  const v = currency === 'TRY' ? usd * rate : usd
  const abs = digits ? fmtDec(Math.abs(v), digits) : fmtInt(Math.abs(v))
  const body = currency === 'TRY' ? `${abs} TL` : `$${abs}`
  return (Math.round(v * 100) < 0 ? '−' : '') + body
}
export const fmtMultiple = (x: number | null) => (x == null ? '—' : `${fmtDec(x, 2)} kat`)
