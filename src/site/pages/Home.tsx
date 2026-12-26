import { ReactNode, Suspense } from 'react'
import { Link } from 'react-router-dom'
import { ArrowRight, Check } from 'lucide-react'
import Calculator from '../components/Calculator'
import LeadForm from '../components/LeadForm'
import PhoneDemo from '../components/PhoneDemo'
import Pricing from '../components/Pricing'
import { FaqList, FinalCta, Hero, HowSection, Pillars, RotaSection, TrustSection, ValueSection } from '../components/Sections'
import { SITE } from '../data/config'

export function LeadSection({ source }: { source?: 'demo' | 'pilot' }) {
  return (
    <section className="sec off" id="talep" aria-labelledby="lead-h">
      <div className="wrap lead-grid">
        <div>
          <span className="eyebrow">{source === 'pilot' ? 'Pilot program' : 'Erken erişim programı'}</span>
          <h2 id="lead-h">BeeBak'ı ilk kullanan arıcılardan biri ol.</h2>
          <p className="lead" style={{ marginTop: 18 }}>Kovan sayını ve üretim şeklini paylaş, erken erişim listesine gir. Sıra sana geldiğinde sana uygun sistemi birlikte belirleyelim.</p>
          <ul className="perks" style={{ flexDirection: 'column', gap: 10, marginTop: 24 }}>
            <li><Check size={20} aria-hidden />Başvuru ücretsizdir, satın alma zorunluluğu yoktur.</li>
            <li><Check size={20} aria-hidden />Kovan sayına göre uygun paketi birlikte seçeriz.</li>
            <li><Check size={20} aria-hidden />Kazanç hesabını kendi rakamlarınla birlikte yaparız.</li>
          </ul>
          <p style={{ marginTop: 24 }}>E-posta: <a href={`mailto:${SITE.email}`} style={{ fontWeight: 800 }}>{SITE.email}</a></p>
        </div>
        <LeadForm source={source} />
      </div>
    </section>
  )
}

/** Bölümü ayrı bir canlandırma (hydration) sınırına alır; uzun görevleri böler. */
const Part = ({ children }: { children: ReactNode }) => <Suspense fallback={null}>{children}</Suspense>

export default function Home() {
  return (
    <>
      <Hero />
      <Part><ValueSection /></Part>
      <Part><Pillars /></Part>
      <Part><RotaSection /></Part>
      <Part><HowSection /></Part>
      <Part>
      <section className="sec sage" id="hesapla" aria-labelledby="calc-h">
        <div className="wrap">
          <div className="sec-head">
            <span className="eyebrow">Kazanç hesaplayıcı</span>
            <h2 id="calc-h">BeeBak sana ne kadar kazandırabilir?</h2>
            <p>Kendi rakamlarını gir, tahmini sonucu hemen gör. Sonuç eksi de çıkabilir; hiçbir rakam yukarı çekilmez.</p>
          </div>
          <Calculator />
        </div>
      </section>
      </Part>
      <Part>
      <section className="sec" id="paketler" aria-labelledby="plan-h">
        <div className="wrap">
          <div className="sec-head center">
            <span className="eyebrow">Paketler</span>
            <h2 id="plan-h">Arılığının büyüklüğüne uygun bir paket seç.</h2>
            <p>Donanımı satın almadan, yıllık kiralama modeliyle BeeBak'ı kullan.</p>
          </div>
          <Pricing />
        </div>
      </section>
      </Part>
      <Part>
      <section className="sec forest" aria-label="Mobil uygulama tanıtımı">
        <div className="wrap"><PhoneDemo /></div>
      </section>
      </Part>
      <Part><TrustSection /></Part>
      <Part>
      <section className="sec" aria-labelledby="faq-h">
        <div className="wrap">
          <div className="sec-head center"><span className="eyebrow">Sıkça sorulan sorular</span><h2 id="faq-h">Aklına takılanlar</h2></div>
          <FaqList limit={6} />
          <p style={{ textAlign: 'center', marginTop: 24 }}><Link to="/sss" className="slink">Bütün soruları gör <ArrowRight size={18} aria-hidden /></Link></p>
        </div>
      </section>
      </Part>
      <Part><LeadSection /></Part>
      <Part><FinalCta /></Part>
    </>
  )
}
