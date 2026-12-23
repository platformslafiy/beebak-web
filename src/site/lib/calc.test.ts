import { describe, expect, it } from 'vitest'
import { CALC_DEFAULTS, CONTRACT_YEARS, EXAMPLE, PACKAGES, SCENARIOS, pkgById, pkgForHives } from '../data/config'
import { calculate, fmtMoney, fmtMultiple } from './calc'

const base = (over: Partial<Parameters<typeof calculate>[0]> = {}) =>
  calculate({ hives: CALC_DEFAULTS.hives, yieldPerHive: CALC_DEFAULTS.yieldPerHive, pricePerKg: CALC_DEFAULTS.pricePerKg, lossPct: CALC_DEFAULTS.lossPct, fee: pkgById('PRO').priceYear, includeMarket: true, a: SCENARIOS.EXPECTED.a, ...over })
const r0 = (n: number) => Math.round(n)
const r2 = (n: number) => Math.round(n * 100) / 100

describe('örnek senaryo (200 kovan, Pro, beklenen)', () => {
  const r = base()
  it('ana sayfadaki tabloyla kalem kalem aynıdır', () => {
    expect(r0(r.extraHoney)).toBe(EXAMPLE.extraHoney)
    expect(r0(r.preventedLoss)).toBe(EXAMPLE.preventedLoss)
    expect(r0(r.feed)).toBe(EXAMPLE.feed)
    expect(r0(r.labor)).toBe(EXAMPLE.labor)
    expect(r0(r.premium)).toBe(EXAMPLE.premium)
    expect(r0(r.total)).toBe(EXAMPLE.total)
    expect(r0(r.netEconomic)).toBe(EXAMPLE.netEconomic)
    expect(r0(r.netCash)).toBe(EXAMPLE.netCash)
    expect(r2(r.roiEconomic!)).toBe(EXAMPLE.roiEconomic)
    expect(r2(r.roiCash!)).toBe(EXAMPLE.roiCash)
  })
  it('tablodaki kalemlerin toplamı tutarlıdır', () => {
    const e = EXAMPLE
    expect(e.extraHoney + e.preventedLoss + e.feed + e.labor + e.premium).toBe(e.total)
    expect(e.total - e.fee).toBe(e.netEconomic)
    expect(e.total - e.labor - e.fee).toBe(e.netCash)
    expect(r0(r.premiumKg)).toBe(e.premiumKg)
    expect(r0(r.extraHoneyKg)).toBe(e.extraHoneyKg)
    expect(r0(r.savedColonies)).toBe(e.savedColonies)
    expect(r0(r.laborHours)).toBe(e.laborHours)
  })
  it('Market katkısı olmadan 3 kat hedefine ulaşılmaz', () => {
    const n = base({ includeMarket: false })
    expect(n.premium).toBe(0)
    expect(r0(n.total)).toBe(EXAMPLE.withoutMarket.total)
    expect(r0(n.netEconomic)).toBe(EXAMPLE.withoutMarket.netEconomic)
    expect(r0(n.netCash)).toBe(EXAMPLE.withoutMarket.netCash)
    expect(r2(n.roiEconomic!)).toBe(EXAMPLE.withoutMarket.roiEconomic)
    expect(r2(n.roiCash!)).toBe(EXAMPLE.withoutMarket.roiCash)
    expect(n.roiEconomic!).toBeLessThan(3)
  })
})

describe('hesap kuralları', () => {
  it('sonuç eksi çıkabilir; 3 kata zorlanmaz', () => {
    const r = base({ hives: 10, fee: pkgById('START').priceYear, a: SCENARIOS.CAUTIOUS.a })
    expect(r.netEconomic).toBeLessThan(0)
    expect(r.roiEconomic!).toBeLessThan(0)
  })
  it('önlenen kayıp gerçek kaybı aşamaz', () => {
    const r = base({ a: { ...SCENARIOS.EXPECTED.a, preventableLossPct: 500 } })
    expect(r.savedColonies).toBeLessThanOrEqual(r.lostColonies)
    expect(base({ lossPct: 0 }).preventedLoss).toBe(0)
  })
  it('daha iyi fiyatla satılan bal mevcut üretimi aşamaz ve ek balı içermez', () => {
    const r = base({ a: { ...SCENARIOS.EXPECTED.a, premiumSharePct: 250 } })
    expect(r.premiumKg).toBe(r.production)
    expect(r.premiumKg).toBeLessThan(r.production + r.extraHoneyKg)
  })
  it('kurtarılan koloninin balı ayrıca sayılmaz', () => {
    const withLoss = base()
    const noLoss = base({ lossPct: 0 })
    expect(withLoss.extraHoney).toBe(noLoss.extraHoney)
    expect(withLoss.total - noLoss.total).toBeCloseTo(withLoss.preventedLoss, 6)
  })
  it('nakit kazanç, işçilik tasarrufunu içermez', () => {
    const r = base()
    expect(r.netEconomic - r.netCash).toBeCloseTo(r.labor, 6)
  })
  it('ek bal, satış fiyatının tamamıyla değil net payıyla değerlenir', () => {
    const r = base()
    expect(r.extraHoney).toBeLessThan(r.extraHoneyKg * CALC_DEFAULTS.pricePerKg)
  })
  it('geçersiz ve sıfır girdilerde çökmez', () => {
    for (const bad of [0, -5, Number.NaN, Number.POSITIVE_INFINITY]) {
      const r = base({ hives: bad, yieldPerHive: bad, pricePerKg: bad, lossPct: bad })
      for (const v of [r.total, r.netEconomic, r.netCash, r.premium, r.extraHoney]) expect(Number.isFinite(v)).toBe(true)
    }
    const zero = base({ hives: 0 })
    expect(zero.total).toBe(0)
    expect(zero.netEconomic).toBe(-799)
    expect(base({ fee: 0 }).roiEconomic).toBeNull()
  })
})

describe('paket fiyatları', () => {
  it('yıllık fiyatlar, aylık karşılıklar ve 3 yıllık toplamlar doğrudur', () => {
    const expected = { START: [399, '33,25', 1197], PRO: [799, '66,58', 2397], ELITE: [1499, '124,92', 4497] } as const
    for (const p of PACKAGES) {
      const [year, month, total] = expected[p.id]
      expect(p.priceYear).toBe(year)
      expect(fmtMoney(p.priceYear / 12, 'USD', 1, 2)).toBe(`$${month}`)
      expect(p.priceYear * CONTRACT_YEARS).toBe(total)
    }
  })
  it('kovan sayısına göre paket önerir', () => {
    expect(pkgForHives(10)).toBe('START'); expect(pkgForHives(50)).toBe('START')
    expect(pkgForHives(51)).toBe('PRO'); expect(pkgForHives(200)).toBe('PRO')
    expect(pkgForHives(201)).toBe('ELITE'); expect(pkgForHives(1500)).toBe('ELITE')
  })
})

describe('biçimlendirme', () => {
  it('para ve kat değerlerini Türkçe biçimde yazar', () => {
    expect(fmtMoney(2676)).toBe('$2.676')
    expect(fmtMoney(-120.4)).toBe('−$120')
    expect(fmtMoney(100, 'TRY', 40)).toBe('4.000 TL')
    expect(fmtMultiple(3.3496)).toBe('3,35 kat')
    expect(fmtMultiple(null)).toBe('—')
  })
})
