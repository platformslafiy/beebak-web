import { FormEvent, useEffect, useRef, useState } from 'react'
import { Link, useSearchParams } from 'react-router-dom'
import { ArrowRight } from 'lucide-react'
import AiDemo from '../components/AiDemo'
import Calculator from '../components/Calculator'
import { PageHead, Photo } from '../components/Layout'
import Pricing from '../components/Pricing'
import RouteMap from '../components/RouteMap'
import { AlertCard, FaqList, FeatureList, FinalCta, HowSection, MarketVisual, StageNote, TrustSection } from '../components/Sections'
import { AVAILABILITY_LABEL, PRODUCT_STAGE, SITE, productById } from '../data/config'
import { track } from '../lib/analytics'
import { CAN_SEND, Field, fieldLines, mailtoHref, sendForm } from '../lib/submit'
import { LeadSection } from './Home'

function NextSteps() {
  return (
    <section className="sec sage">
      <div className="wrap" style={{ textAlign: 'center' }}>
        <h2>Kendi arılığın için hesaplayalım.</h2>
        <p className="lead" style={{ margin: '16px auto 24px' }}>Kovan sayını gir, tahmini kazancını gör. İstersen erken erişim programına katıl.</p>
        <div className="hero-cta" style={{ justifyContent: 'center', marginBottom: 0 }}>
          <Link to="/kazanc-hesapla" className="sbtn primary" onClick={() => track('hero_calculator_click', { place: 'page_end' })}>Kazancımı Hesapla</Link>
          <Link to="/iletisim" className="sbtn line">Erken Erişim Programına Katıl</Link>
        </div>
      </div>
    </section>
  )
}

export function HowItWorks() {
  return (
    <>
      <PageHead eyebrow="Nasıl çalışır?" title="Kurulumu kolay, kullanımı daha kolay.">Her kovana cihaz takman gerekmez. Arılığını temsil eden örnek kovanlar izlenir, yapay zekâ gördüklerini sana sade bir dille anlatır.</PageHead>
      <HowSection full />
      <section className="sec off">
        <div className="wrap value-grid" style={{ alignItems: 'center' }}>
          <Photo name="saha-arici" alt="Arılıkta telefonundan kovan bilgilerine bakan arıcı" width={955} height={1080} className="rounded" />
          <div>
            <h2>Arılıkta internet de elektrik de gerekmez.</h2>
            <p className="lead" style={{ marginTop: 16 }}>Sensörler pille çalışır. Merkezi bağlantı cihazı güneş paneli ve bataryayla çalışacak şekilde tasarlanıyor ve kendi SIM kartını kullanır.</p>
            <div className="cols3" style={{ gridTemplateColumns: '1fr', gap: 14, marginTop: 24 }}>
              <div className="plain-card"><h3>Neye ihtiyaç var?</h3><p>Arılığın bulunduğu yerde mobil şebeke kapsaması olmalı. Kapsama olmayan yerlerde veri iletilemez.</p></div>
              <div className="plain-card"><h3>Hangi kovanlar izlenir?</h3><p>Sensör takılan örnek kovanlar tek tek izlenir. Diğer kovanların için arılığın genel gidişatını görürsün; her kovan ayrı ayrı ölçülmez.</p></div>
              <div className="plain-card"><h3>Gezgin arıcıysan</h3><p>Sensörler kovanla birlikte taşınır. Merkezi bağlantı cihazını yeni arılığına kurman yeterlidir.</p></div>
            </div>
          </div>
        </div>
      </section>
      <NextSteps />
    </>
  )
}

export function SolutionIot() {
  const p = productById('iot')
  return (
    <>
      <PageHead eyebrow={`${p.name} · ${AVAILABILITY_LABEL[p.stage]}`} title={p.headline}>{p.value}</PageHead>
      <section className="sec">
        <div className="wrap pillar" style={{ paddingTop: 0 }}>
          <div className="pillar-media"><Photo name="cihaz-kovan" alt="Kovan kapağının altına yerleştirilmiş küçük BeeBak sensörü (ürün konsepti)" width={826} height={727} eager /><AlertCard /></div>
          <div>
            <h2 style={{ marginBottom: 18 }}>Neleri takip eder?</h2>
            <FeatureList p={p} />
            <p className="fine">Görsel ürün konseptidir; son ürün farklılık gösterebilir.</p>
          </div>
        </div>
      </section>
      <section className="sec off">
        <div className="wrap">
          <div className="sec-head"><h2>Her kovana sensör gerekmez.</h2><p>Arılığını temsil eden örnek kovanlar izlenir. Bu sayede maliyet düşük kalır.</p></div>
          <div className="cols3">
            <div className="plain-card"><h3>Sensörlü kovanlar</h3><p>Sıcaklık, nem ve ses bu kovanlarda ölçülür. Tek tek uyarılar yalnızca bu kovanlar için gelir.</p></div>
            <div className="plain-card"><h3>Tartılı kovanlar</h3><p>Sensörlü kovanların bir kısmına tartı kurulur. Bal akışını ve yem tüketimini ağırlıktan izlersin.</p></div>
            <div className="plain-card"><h3>Diğer kovanların</h3><p>Sensörsüz kovanlar ayrı ayrı ölçülmez. Örnek kovanlardan elde edilen bilgi, arılığın geneli için sana fikir verir.</p></div>
          </div>
          <p className="fine" style={{ marginTop: 20 }}>Örnek: BeeBak Pro paketinde 200 kovana kadar bir arılık için 10 sensör ve 3 tartı bulunur.</p>
        </div>
      </section>
      <section className="sec" aria-labelledby="guv-h">
        <div className="wrap">
          <div className="sec-head">
            <span className="tag">BeeBak Güvenlik · {AVAILABILITY_LABEL.SOON}</span>
            <h2 id="guv-h" style={{ marginTop: 14 }}>Kovanın yerinden oynarsa haberin olsun.</h2>
            <p>Hırsızlık, ayı saldırısı ve fırtına arıcının en büyük korkularından. BeeBak Güvenlik ile kovandaki hareketi algılayıp telefonuna hemen uyarı göndermeyi hedefliyoruz.</p>
          </div>
          <div className="cols3">
            <div className="plain-card"><h3>Hırsızlık ve izinsiz taşıma</h3><p>Kovan senin bilgin dışında kaldırılır veya taşınırsa uyarı alırsın.</p></div>
            <div className="plain-card"><h3>Devrilme ve darbe</h3><p>Ayı saldırısı, fırtına veya hayvan çarpması gibi durumlarda kovan devrilir ya da sert darbe alırsa haber verilir.</p></div>
            <div className="plain-card"><h3>Konum değişikliği</h3><p>Arılığın bulunduğu yer beklenmedik biçimde değişirse bildirim gelir.</p></div>
          </div>
          <p className="fine" style={{ marginTop: 20 }}>BeeBak Güvenlik hazırlık aşamasındadır ve henüz paketlere dahil değildir. Uyarılar hırsızlığı veya saldırıyı engellemez; erken haber vermeyi amaçlar.</p>
        </div>
      </section>
      <NextSteps />
    </>
  )
}

export function SolutionAi() {
  const p = productById('ai')
  return (
    <>
      <PageHead eyebrow={`${p.name} · ${AVAILABILITY_LABEL[p.stage]}`} title={p.headline}>{p.value}</PageHead>
      <section className="sec">
        <div className="wrap pillar" style={{ paddingTop: 0, alignItems: 'start' }}>
          <div className="pillar-media"><AiDemo /></div>
          <div>
            <h2 style={{ marginBottom: 18 }}>Sana nasıl yardımcı olur?</h2>
            <FeatureList p={p} />
            <StageNote><b>Kesin teşhis koymaz.</b> BeeBak AI riskli görünen değişimleri haber verir ve kontrol etmeni önerir. Hastalık şüphesinde veteriner hekime ve laboratuvara başvurmalısın.</StageNote>
          </div>
        </div>
      </section>
      <section className="sec off">
        <div className="wrap">
          <div className="sec-head"><h2>Grafik okumana gerek yok.</h2><p>BeeBak AI ölçümleri senin yerine izler ve ne yapabileceğini sade bir dille söyler.</p></div>
          <div className="cols3">
            <div className="plain-card"><h3>Her kovanı kendi geçmişiyle karşılaştırır</h3><p>Sensörlü bir kovanda olağan dışı bir değişim olduğunda haber verir.</p></div>
            <div className="plain-card"><h3>Önce nereye bakacağını söyler</h3><p>Günlük özetle, o gün kontrol etmeye değer kovanları öne çıkarır.</p></div>
            <div className="plain-card"><h3>Karar yine senin</h3><p>Öneriler yol göstermek içindir. Kovanı açıp görmek ve karar vermek sana aittir.</p></div>
          </div>
        </div>
      </section>
      <NextSteps />
    </>
  )
}

export function SolutionMarket() {
  const p = productById('market')
  useEffect(() => { track('market_interest', { place: 'market_page' }) }, [])
  return (
    <>
      <PageHead eyebrow={`${p.name} · ${AVAILABILITY_LABEL[p.stage]}`} title={p.headline}>{p.value}</PageHead>
      <section className="sec">
        <div className="wrap pillar" style={{ paddingTop: 0 }}>
          <div className="pillar-media"><MarketVisual /></div>
          <div>
            <h2 style={{ marginBottom: 18 }}>Planlanan özellikler</h2>
            <FeatureList p={p} />
            <StageNote><b>BeeBak Market hazırlık aşamasındadır.</b> BeeBak balını satın almaz ve satış garantisi vermez. Bal pasaportu bir sertifika veya laboratuvar onayı değildir; senin tuttuğun üretim kayıtlarını alıcıya gösterir.</StageNote>
          </div>
        </div>
      </section>
      <section className="sec forest" aria-labelledby="mrota-h">
        <div className="wrap">
          <div className="sec-head"><span className="eyebrow">BeeBak Rota · Yakında</span><h2 id="mrota-h">Balın hikâyesi bölgesinden başlar.</h2><p>Bölgesel bal akışı ve çiçeklenme bilgileri, hem üretim planına hem de balının hikâyesine destek olmayı hedefler.</p></div>
          <RouteMap />
        </div>
      </section>
      <section className="sec off">
        <div className="wrap" style={{ textAlign: 'center' }}>
          <h2>Market hazır olduğunda haber verelim.</h2>
          <p className="lead" style={{ margin: '16px auto 24px' }}>Talep formunu doldur; pilot kullanıcılarımıza öncelik vereceğiz.</p>
          <Link to="/iletisim?program=pilot" className="sbtn primary">Pilot Programa Katıl <ArrowRight size={20} aria-hidden /></Link>
        </div>
      </section>
    </>
  )
}

export function CalculatorPage() {
  return (
    <>
      <PageHead eyebrow="Kazanç hesaplayıcı" title="BeeBak sana ne kadar kazandırabilir?">Kendi rakamlarını gir, tahmini sonucu hemen gör. Sonuç eksi de çıkabilir; hiçbir rakam yukarı çekilmez.</PageHead>
      <section className="sec sage" style={{ paddingTop: 40 }}>
        <div className="wrap">
          <Calculator />
          <div className="terms" style={{ marginTop: 28 }}>
            <h2 style={{ fontSize: 22 }}>Hesap nasıl yapılıyor?</h2>
            <ul>
              <li>Yıllık üretim = kovan sayısı × kovan başına bal</li>
              <li>Ek bal faydası = ek bal × satış fiyatı × elde kalan pay</li>
              <li>Önlenen kayıp = kurtarılan koloni × yenileme maliyeti</li>
              <li>Daha iyi satış = seçilen bal miktarı × ilave net marj</li>
              <li>İşçilik = kazanılan saat × saatin değeri (nakit değildir)</li>
              <li>Net ekonomik kazanç = toplam fayda − yıllık ücret</li>
              <li>Net nakit kazanç = toplam fayda − işçilik − yıllık ücret</li>
              <li>Getiri = net kazanç ÷ yıllık ücret</li>
            </ul>
            <p className="fine" style={{ margin: '14px 0 0' }}>Ek bal yalnızca bir kez sayılır. Kurtarılan koloninin balı ayrıca eklenmez. Daha iyi fiyata satılan bal üretimini, önlenen kayıp gerçek kaybını aşamaz. Sonuçlar tahmindir; ölçülmüş sonuç veya garanti değildir.</p>
          </div>
        </div>
      </section>
    </>
  )
}

export function PricingPage() {
  return (
    <>
      <PageHead eyebrow="Paketler" title="Arılığının büyüklüğüne uygun bir paket seç.">Donanımı satın almadan, yıllık kiralama modeliyle BeeBak'ı kullan.</PageHead>
      <section className="sec" style={{ paddingTop: 56 }}><div className="wrap"><Pricing h="h2" /></div></section>
      <NextSteps />
    </>
  )
}

export function FaqPage() {
  return (
    <>
      <PageHead eyebrow="Sıkça sorulan sorular" title="Aklına takılanlar">Yanıtını bulamadığın bir soru olursa bize yaz.</PageHead>
      <section className="sec" style={{ paddingTop: 40 }}><div className="wrap"><FaqList /></div></section>
      <NextSteps />
    </>
  )
}

export function About() {
  return (
    <>
      <PageHead eyebrow="Hakkımızda" title="Arıcının emeğinin karşılığını alması için çalışıyoruz.">BeeBak; kovanını koruyan sensörleri, üretimine yol gösteren yapay zekâyı ve balını değerinde satmana yardım etmeyi hedefleyen Market'i tek platformda buluşturur.</PageHead>
      <section className="sec">
        <div className="wrap value-grid" style={{ alignItems: 'center' }}>
          <div>
            <h2>Neden BeeBak?</h2>
            <p className="lead" style={{ marginTop: 16 }}>Arıcılık emek ister. Kovanda bir şey ters gittiğinde çoğu zaman geç fark edilir; iyi bal da çoğu zaman değerinin altında satılır.</p>
            <p>BeeBak'ı bu iki sorunu birlikte çözmek için geliştiriyoruz: kovandaki değişimi erken haber vermek ve üreticinin balını hak ettiği değerde satabilmesine destek olmak.</p>
            <p><b style={{ color: 'var(--forest)' }}>{PRODUCT_STAGE.label}.</b> {PRODUCT_STAGE.note}</p>
          </div>
          <Photo name="arilik-vadi" alt="Vadide sıralanmış ahşap arı kovanları" width={832} height={968} className="rounded" />
        </div>
      </section>
      <TrustSection />
      <FinalCta />
    </>
  )
}

export function Contact() {
  const [params] = useSearchParams()
  // Ön oluşturulan HTML ile aynı başlasın diye parametre ilk çizimden sonra okunur.
  const [pilot, setPilot] = useState(false)
  useEffect(() => { setPilot(params.get('program') === 'pilot') }, [params])
  return (
    <>
      <PageHead eyebrow={pilot ? 'Pilot program' : 'İletişim'} title={pilot ? 'Pilot programa katıl.' : 'Erken erişim programına katıl.'}>
        {pilot ? 'BeeBak pilot aşamasında. Arılığını tanıyalım, pilot programa uygunluğunu birlikte değerlendirelim.' : 'Formu doldur, erken erişim listesine gir. Sıra sana geldiğinde seni arayalım. İstersen doğrudan e-posta da gönderebilirsin.'}
      </PageHead>
      <LeadSection source={pilot ? 'pilot' : 'demo'} />
    </>
  )
}

type Send = { kind: 'idle' | 'sending' | 'ok' | 'mail' | 'err'; text?: string }
export function Dealer() {
  const [s, setS] = useState<Send>({ kind: 'idle' })
  const opened = useRef(0)
  useEffect(() => { opened.current = Date.now() }, [])
  async function onSubmit(e: FormEvent<HTMLFormElement>) {
    e.preventDefault()
    if (s.kind === 'sending') return
    if (!e.currentTarget.reportValidity()) return
    const f = Object.fromEntries(new FormData(e.currentTarget)) as Record<string, string>
    if (f.website || Date.now() - opened.current < 3000) { setS({ kind: 'err', text: 'Form çok hızlı gönderildi. Birkaç saniye sonra tekrar dene.' }); return }
    const payload = { companyName: f.companyName, contactName: f.contactName, email: f.email, phone: f.phone, city: f.city, experience: f.experience || undefined, message: f.message || undefined }
    const fields: Field[] = [['Firma / birlik', payload.companyName], ['Yetkili', payload.contactName], ['E-posta', payload.email], ['Telefon', payload.phone], ['İl', payload.city], ['Deneyim', payload.experience ?? ''], ['Mesaj', payload.message ?? '']]
    if (!CAN_SEND) {
      window.location.href = mailtoHref(SITE.email, 'BeeBak bayilik başvurusu', fieldLines(fields))
      setS({ kind: 'mail' }); return
    }
    setS({ kind: 'sending' })
    const r = await sendForm('/public/dealer-application', payload, 'BeeBak bayilik başvurusu', fields)
    setS(r.ok ? { kind: 'ok' } : { kind: 'err', text: r.message })
  }
  return (
    <>
      <PageHead eyebrow="Bayilik" title="BeeBak satış ortağı ol.">Bölgendeki arıcılara BeeBak'ı tanıt, kurulumda onlara destek ol.</PageHead>
      <section className="sec">
        <div className="wrap">
          <div className="cols3" style={{ marginBottom: 48 }}>
            <div className="plain-card"><h2>Kimler başvurabilir?</h2><p>Arıcılık malzemesi satıcıları, arıcı birlikleri, ziraat danışmanları ve bölgesinde arıcı çevresi olan girişimciler.</p></div>
            <div className="plain-card"><h2>Ne sunmayı hedefliyoruz?</h2><p>Saha eğitimi, tanıtım malzemesi ve müşterilerini takip edeceğin bayi paneli. Ticari koşulları görüşmede birlikte belirleriz.</p></div>
            <div className="plain-card"><h2>Senden beklentimiz</h2><p>Arıcıyla yüz yüze iletişim, kurulumda yerinde destek ve bölgendeki pilot çalışmalara katkı.</p></div>
          </div>
          <div className="lead-grid">
            <div>
              <h2>Başvuru formu</h2>
              <p className="lead" style={{ marginTop: 16 }}>Başvurunu inceleyip seninle iletişime geçeceğiz.</p>
              <div className="plain-card" style={{ marginTop: 24 }}><h3>Mevcut bayimiz misin?</h3><p>Müşterilerini ve sözleşme durumlarını bayi panelinden takip edebilirsin.</p><a className="sbtn line" href="/panel" style={{ marginTop: 14 }}>Bayi paneline giriş</a></div>
            </div>
            {s.kind === 'ok' ? (
              <div className="lform" role="status"><div className="notice ok"><div><b>Başvurun bize ulaştı.</b><br />En kısa sürede seninle iletişime geçeceğiz.</div></div></div>
            ) : (
              <form className="lform" onSubmit={onSubmit} aria-label="Bayilik başvuru formu">
                <div className="row2">
                  <div className="fld"><label htmlFor="d-co">Firma / birlik adı</label><input id="d-co" name="companyName" required minLength={2} maxLength={160} /></div>
                  <div className="fld"><label htmlFor="d-name">Yetkili ad soyad</label><input id="d-name" name="contactName" required minLength={2} maxLength={120} autoComplete="name" /></div>
                </div>
                <div className="row2">
                  <div className="fld"><label htmlFor="d-email">E-posta</label><input id="d-email" name="email" type="email" required autoComplete="email" /></div>
                  <div className="fld"><label htmlFor="d-phone">Telefon</label><input id="d-phone" name="phone" type="tel" required pattern="\+?[0-9 ()\-]{7,20}" autoComplete="tel" placeholder="05xx xxx xx xx" /></div>
                </div>
                <div className="fld"><label htmlFor="d-city">İl</label><input id="d-city" name="city" required minLength={2} maxLength={80} /></div>
                <div className="fld"><label htmlFor="d-exp">Arıcılık sektöründeki deneyimin (isteğe bağlı)</label><input id="d-exp" name="experience" maxLength={2000} /></div>
                <div className="fld"><label htmlFor="d-msg">Eklemek istediklerin (isteğe bağlı)</label><textarea id="d-msg" name="message" rows={4} maxLength={4000} /></div>
                <div className="hp" aria-hidden="true"><label htmlFor="d-website">Bu alanı boş bırakın</label><input id="d-website" name="website" tabIndex={-1} autoComplete="off" /></div>
                <label className="consent"><input type="checkbox" required /><span>Bilgilerimin başvurumun değerlendirilmesi amacıyla işlenmesini kabul ediyorum. <Link to="/kvkk">KVKK aydınlatma metni</Link></span></label>
                <button className="sbtn primary block" disabled={s.kind === 'sending'}>{s.kind === 'sending' ? 'Gönderiliyor…' : 'Başvuruyu Gönder'}</button>
                {s.kind === 'err' && <div className="notice bad" role="alert"><div><b>Başvurun gönderilemedi.</b> {s.text} İstersen <a href={`mailto:${SITE.email}`}>{SITE.email}</a> adresine yazabilirsin.</div></div>}
                {s.kind === 'mail' && <div className="notice warn" role="status"><div><b>Başvurun henüz gönderilmedi.</b> E-posta uygulaman açıldı; oradaki “Gönder” düğmesine bastığında başvurun bize ulaşır.</div></div>}
              </form>
            )}
          </div>
        </div>
      </section>
    </>
  )
}

export function Kvkk() {
  return (
    <>
      <PageHead eyebrow="KVKK ve gizlilik" title="Kişisel verilerin korunması">Bu metin taslaktır; yayın öncesinde hukuk danışmanı tarafından gözden geçirilecektir.</PageHead>
      <section className="sec" style={{ paddingTop: 40 }}>
        <div className="wrap prose">
          <h2>Hangi verileri işliyoruz?</h2>
          <p>Talep ve başvuru formlarında paylaştığın ad, telefon, il, ilçe, kovan sayısı ve arıcılık şekli; bayilik başvurularında e-posta adresi; müşterilerimiz için sözleşme ve ödeme bilgileri; kovanlardan gelen sensör ölçümleri ve arılık konumu; uygulamaya yüklenen kovan fotoğrafları.</p>
          <h2>Neden işliyoruz?</h2>
          <p>Talebini yanıtlamak, sözleşmeyi kurmak ve yürütmek, kovan takibi ve yapay zekâ önerileri hizmetini sunmak, yasal yükümlülüklerimizi yerine getirmek için.</p>
          <h2>Tanıtım iletileri</h2>
          <p>Kampanya ve duyuru iletileri yalnızca ayrıca izin verdiysen gönderilir. Bu izni dilediğin zaman geri alabilirsin.</p>
          <h2>Kimlerle paylaşıyoruz?</h2>
          <p>Verilerin, hizmeti sunmak için çalıştığımız barındırma, form iletimi ve altyapı sağlayıcıları dışında üçüncü kişilerle paylaşılmaz. Arılığının konumu başkalarına gösterilmez. Bölgesel özetlerde yalnızca izin veren arıcıların verileri, kimliği belli olmayacak şekilde toplu olarak kullanılır.</p>
          <h2>Site kullanım istatistikleri</h2>
          <p>Yalnızca izin verirsen anonim kullanım istatistikleri toplanır. Form bilgilerin ve hesaplayıcıya girdiğin rakamlar istatistik servislerine gönderilmez.</p>
          <h2>Hakların</h2>
          <p>6698 sayılı Kanun'un 11. maddesi kapsamında verilerine erişme, düzeltilmesini veya silinmesini isteme hakkına sahipsin. Taleplerini <a href={`mailto:${SITE.email}`}>{SITE.email}</a> adresine iletebilirsin.</p>
        </div>
      </section>
    </>
  )
}

export function NotFound() {
  return (
    <section className="sec" style={{ textAlign: 'center' }}>
      <div className="wrap">
        <h1 style={{ fontSize: 44, marginBottom: 16 }}>Sayfa bulunamadı</h1>
        <p className="lead" style={{ margin: '0 auto 24px' }}>Aradığın sayfa taşınmış veya hiç var olmamış olabilir.</p>
        <Link className="sbtn primary" to="/">Ana sayfaya dön</Link>
      </div>
    </section>
  )
}
