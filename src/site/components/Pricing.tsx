import { useEffect } from 'react'
import { Link } from 'react-router-dom'
import { Check } from 'lucide-react'
import { AVAILABILITY_LABEL, COMMERCIAL_TERMS, CONTRACT_YEARS, PACKAGES } from '../data/config'
import { track } from '../lib/analytics'
import { fmtDec, fmtMoney } from '../lib/calc'
import { savePrefill } from './Calculator'

/** h: paket başlıklarının düzeyi (sayfa başlığının hemen altındaysa h2). */
export default function Pricing({ h: H = 'h3' }: { h?: 'h2' | 'h3' }) {
  useEffect(() => { track('pricing_viewed') }, [])
  return (
    <>
      <div className="plans">
        {PACKAGES.map((p) => (
          <article key={p.id} className={'plan' + (p.recommended ? ' rec' : '')} aria-label={p.name}>
            {p.recommended && <span className="badge">Önerilen Paket</span>}
            <H className="plan-name">{p.name}</H>
            <p className="aud">{p.audience}</p>
            <div className="price num">{fmtMoney(p.priceYear)} <small>/ yıl</small></div>
            <p className="eq">Aylık karşılığı: ${fmtDec(p.priceYear / 12, 2)} (yalnızca karşılaştırma için; ödeme yıllıktır)</p>
            <p className="total num">{CONTRACT_YEARS} yıllık sözleşme toplamı: {fmtMoney(p.priceYear * CONTRACT_YEARS)}</p>
            <ul>
              {p.features.map((f) => (
                <li key={f.text}><Check size={18} aria-hidden /><span>{f.text}{f.status && <> <span className="tag honey" style={{ fontSize: 11, padding: '2px 6px' }}>{AVAILABILITY_LABEL[f.status]}</span></>}</span></li>
              ))}
            </ul>
            <Link to="/iletisim" className={'sbtn block ' + (p.recommended ? 'primary' : 'line')}
              onClick={() => { track('package_selected', { package: p.id, place: 'pricing' }); savePrefill({ hives: 0, packageId: p.id, summary: '' }) }}>{p.cta}</Link>
          </article>
        ))}
      </div>
      <div className="terms">
        <H className="plan-name" style={{ fontSize: 21 }}>Sözleşme koşulları</H>
        <ul>{COMMERCIAL_TERMS.map((t) => <li key={t}>{t}</li>)}</ul>
        <p className="fine" style={{ margin: '14px 0 0' }}>
          Fiyatlar ABD doları cinsinden yıllık abonelik bedelidir. Vergi, kurulum ve kapsam ayrıntıları sözleşmede belirlenir.
          “Yakında” etiketli hizmetler henüz kullanıma açık değildir; planlanan hizmetlerdir.
        </p>
      </div>
    </>
  )
}
