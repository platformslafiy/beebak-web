import { FormEvent, useEffect, useRef, useState } from 'react'
import { Link } from 'react-router-dom'
import { AlertTriangle, CheckCircle2, Mail, MessageCircle } from 'lucide-react'
import { PACKAGES, SITE } from '../data/config'
import { track } from '../lib/analytics'
import { CAN_SEND, Field, fieldLines, mailtoHref, sendForm, whatsappHref, whatsappText } from '../lib/submit'
import { readPrefill } from './Calculator'

const PROVINCES = ['Adana', 'Adıyaman', 'Afyonkarahisar', 'Ağrı', 'Aksaray', 'Amasya', 'Ankara', 'Antalya', 'Ardahan', 'Artvin', 'Aydın', 'Balıkesir', 'Bartın', 'Batman', 'Bayburt', 'Bilecik', 'Bingöl', 'Bitlis', 'Bolu', 'Burdur', 'Bursa', 'Çanakkale', 'Çankırı', 'Çorum', 'Denizli', 'Diyarbakır', 'Düzce', 'Edirne', 'Elazığ', 'Erzincan', 'Erzurum', 'Eskişehir', 'Gaziantep', 'Giresun', 'Gümüşhane', 'Hakkâri', 'Hatay', 'Iğdır', 'Isparta', 'İstanbul', 'İzmir', 'Kahramanmaraş', 'Karabük', 'Karaman', 'Kars', 'Kastamonu', 'Kayseri', 'Kilis', 'Kırıkkale', 'Kırklareli', 'Kırşehir', 'Kocaeli', 'Konya', 'Kütahya', 'Malatya', 'Manisa', 'Mardin', 'Mersin', 'Muğla', 'Muş', 'Nevşehir', 'Niğde', 'Ordu', 'Osmaniye', 'Rize', 'Sakarya', 'Samsun', 'Siirt', 'Sinop', 'Sivas', 'Şanlıurfa', 'Şırnak', 'Tekirdağ', 'Tokat', 'Trabzon', 'Tunceli', 'Uşak', 'Van', 'Yalova', 'Yozgat', 'Zonguldak']
const TYPE_LABEL = { STATIONARY: 'Sabit arıcılık', MIGRATORY: 'Gezgin arıcılık' } as const
const METHOD_LABEL = { PHONE: 'Telefonla arayın', WHATSAPP: 'WhatsApp’tan yazın' } as const

type Errors = Partial<Record<'name' | 'phone' | 'city' | 'district' | 'hiveCount' | 'beekeepingType' | 'kvkk', string>>
type State = { kind: 'idle' } | { kind: 'sending' } | { kind: 'ok' } | { kind: 'mail' } | { kind: 'err'; text: string }
const SENT_KEY = 'beebak-lead-sent'

/** 05xx xxx xx xx, +90…, 90… biçimlerini kabul eder; 10 haneli ulusal numaraya indirger. */
export function normalizePhone(raw: string): string | null {
  let d = raw.replace(/\D/g, '')
  if (d.startsWith('0090')) d = d.slice(4)
  else if (d.startsWith('90') && d.length === 12) d = d.slice(2)
  else if (d.startsWith('0')) d = d.slice(1)
  return /^[2-5]\d{9}$/.test(d) ? d : null
}

export default function LeadForm({ source = 'demo' }: { source?: 'demo' | 'pilot' }) {
  const [state, setState] = useState<State>({ kind: 'idle' })
  const [errors, setErrors] = useState<Errors>({})
  const [summary, setSummary] = useState('')
  const [hives, setHives] = useState('')
  const [pkg, setPkg] = useState('UNSURE')
  const formRef = useRef<HTMLFormElement>(null)
  const openedAt = useRef(0)
  const startedRef = useRef(false)

  useEffect(() => {
    openedAt.current = Date.now()
    const p = readPrefill()
    if (p) { if (p.hives > 0) setHives(String(p.hives)); setPkg(p.packageId); setSummary(p.summary) }
  }, [])

  const started = () => { if (!startedRef.current) { startedRef.current = true; if (source === 'pilot') track('pilot_application_started') } }

  function collect() {
    const f = Object.fromEntries(new FormData(formRef.current!)) as Record<string, string>
    const e: Errors = {}
    const name = (f.name ?? '').trim()
    if (name.length < 3 || !name.includes(' ')) e.name = 'Adını ve soyadını yaz.'
    const phone = normalizePhone(f.phone ?? '')
    if (!phone) e.phone = 'Telefon numaranı başında 0 ile 11 hane olarak yaz. Örnek: 05xx xxx xx xx'
    if (!PROVINCES.includes(f.city)) e.city = 'İlini listeden seç.'
    const district = (f.district ?? '').trim()
    if (district.length < 2) e.district = 'İlçeni yaz.'
    const hiveCount = Number(f.hiveCount)
    if (!Number.isInteger(hiveCount) || hiveCount < 1 || hiveCount > 100000) e.hiveCount = 'Kovan sayını rakamla yaz.'
    if (!f.beekeepingType) e.beekeepingType = 'Birini seç.'
    if (!f.kvkk) e.kvkk = 'Devam etmek için bu kutuyu işaretle.'
    return {
      e, honeypot: f.website ?? '',
      payload: {
        name, phone: phone ? '+90' + phone : '', city: f.city, district, hiveCount,
        beekeepingType: f.beekeepingType as keyof typeof TYPE_LABEL, packageId: f.packageId, contactMethod: (f.contactMethod || 'PHONE') as keyof typeof METHOD_LABEL,
        kvkkConsent: !!f.kvkk, marketingConsent: !!f.marketing, calcSummary: summary || undefined, source,
      },
    }
  }
  const fields = (p: ReturnType<typeof collect>['payload']): Field[] => [
    ['Başvuru türü', p.source === 'pilot' ? 'Pilot program' : 'Erken erişim programı'],
    ['Ad Soyad', p.name], ['Telefon', p.phone], ['İl / İlçe', `${p.city} / ${p.district}`], ['Kovan sayısı', String(p.hiveCount)], ['Arıcılık şekli', TYPE_LABEL[p.beekeepingType]],
    ['İlgilendiği paket', PACKAGES.find((x) => x.id === p.packageId)?.name ?? 'Emin değil'], ['İletişim tercihi', METHOD_LABEL[p.contactMethod]],
    ['Tanıtım iletisi izni', p.marketingConsent ? 'Evet' : 'Hayır'], ['Hesaplayıcı özeti', p.calcSummary ?? ''],
  ]
  const SUBJECT = 'BeeBak erken erişim başvurusu'

  async function onSubmit(ev: FormEvent) {
    ev.preventDefault()
    if (state.kind === 'sending') return // çift gönderimi önle
    const { e, payload, honeypot } = collect()
    setErrors(e)
    if (Object.keys(e).length) {
      setTimeout(() => formRef.current?.querySelector<HTMLElement>('[aria-invalid="true"], fieldset[data-invalid="true"] input')?.focus(), 0)
      return
    }
    // Basit bot koruması: gizli alan dolduysa veya form 3 saniyeden kısa sürede gönderildiyse işlem yapılmaz.
    if (honeypot || Date.now() - openedAt.current < 3000) { setState({ kind: 'err', text: 'Form çok hızlı gönderildi. Lütfen birkaç saniye sonra tekrar dene.' }); return }

    if (!CAN_SEND) {
      // Kayıt servisi bağlı değilken "başarılı" gösterilmez; talep kullanıcının kendi e-postasıyla iletilir.
      window.location.href = mailtoHref(SITE.email, SUBJECT, fieldLines(fields(payload)))
      setState({ kind: 'mail' })
      return
    }
    const key = `${payload.phone}|${payload.hiveCount}|${payload.packageId}`
    try { if (sessionStorage.getItem(SENT_KEY) === key) { setState({ kind: 'ok' }); return } } catch { /* yok say */ }
    setState({ kind: 'sending' })
    const res = await sendForm('/public/demo-request', { ...payload, website: honeypot }, SUBJECT, fields(payload))
    if (res.ok) {
      try { sessionStorage.setItem(SENT_KEY, key); sessionStorage.removeItem('beebak-lead-prefill') } catch { /* yok say */ }
      track('demo_requested', { package: payload.packageId, source })
      if (source === 'pilot') track('pilot_application_completed')
      setState({ kind: 'ok' })
    } else setState({ kind: 'err', text: res.message })
  }

  if (state.kind === 'ok') {
    return (
      <div className="lform" role="status">
        <div className="notice ok"><CheckCircle2 size={24} aria-hidden /><div><b>Başvurun bize ulaştı.</b><br />Erken erişim listesine eklendin. Seçtiğin yöntemle seninle iletişime geçeceğiz.</div></div>
        <Link to="/kazanc-hesapla" className="sbtn line">Kazancını hesapla</Link>
      </div>
    )
  }
  const err = (k: keyof Errors) => errors[k] ? <span className="err" id={`lf-${k}-err`}>{errors[k]}</span> : null
  const inv = (k: keyof Errors) => ({ 'aria-invalid': !!errors[k] || undefined, 'aria-describedby': errors[k] ? `lf-${k}-err` : undefined })
  const sending = state.kind === 'sending'

  return (
    <form className="lform" ref={formRef} onSubmit={onSubmit} noValidate onChange={started} aria-label="Erken erişim başvuru formu">
      {summary && <div className="calc-chip"><b>Hesabın forma eklendi.</b> {summary} <button type="button" onClick={() => setSummary('')} style={{ border: 0, background: 'none', color: 'var(--green)', fontWeight: 800, cursor: 'pointer', padding: '8px 4px', textDecoration: 'underline' }}>Kaldır</button></div>}
      <div className="row2">
        <div className="fld"><label htmlFor="lf-name">Ad Soyad</label><input id="lf-name" name="name" autoComplete="name" required {...inv('name')} />{err('name')}</div>
        <div className="fld"><label htmlFor="lf-phone">Telefon</label><input id="lf-phone" name="phone" type="tel" inputMode="tel" autoComplete="tel" placeholder="05xx xxx xx xx" required {...inv('phone')} />{err('phone')}</div>
      </div>
      <div className="row2">
        <div className="fld"><label htmlFor="lf-city">İl</label>
          <select id="lf-city" name="city" defaultValue="" required {...inv('city')}><option value="" disabled>İl seç</option>{PROVINCES.map((p) => <option key={p}>{p}</option>)}</select>{err('city')}
        </div>
        <div className="fld"><label htmlFor="lf-district">İlçe</label><input id="lf-district" name="district" autoComplete="address-level2" required {...inv('district')} />{err('district')}</div>
      </div>
      <div className="row2">
        <div className="fld"><label htmlFor="lf-hives">Kovan sayısı</label><input id="lf-hives" name="hiveCount" inputMode="numeric" value={hives} onChange={(e) => setHives(e.target.value.replace(/\D/g, '').slice(0, 6))} required {...inv('hiveCount')} />{err('hiveCount')}</div>
        <div className="fld"><label htmlFor="lf-pkg">İlgilendiğin paket</label>
          <select id="lf-pkg" name="packageId" value={pkg} onChange={(e) => setPkg(e.target.value)}>
            <option value="UNSURE">Emin değilim, birlikte seçelim</option>{PACKAGES.map((p) => <option key={p.id} value={p.id}>{p.name} · {p.audience}</option>)}
          </select>
        </div>
      </div>
      <fieldset className="fld" data-invalid={!!errors.beekeepingType}>
        <legend>Arıcılık şeklin</legend>
        <div className="radios">{(Object.keys(TYPE_LABEL) as (keyof typeof TYPE_LABEL)[]).map((k) => <label key={k}><input type="radio" name="beekeepingType" value={k} aria-describedby={errors.beekeepingType ? 'lf-beekeepingType-err' : undefined} /> {TYPE_LABEL[k]}</label>)}</div>
        {err('beekeepingType')}
      </fieldset>
      <fieldset className="fld">
        <legend>Sana nasıl ulaşalım?</legend>
        <div className="radios">{(Object.keys(METHOD_LABEL) as (keyof typeof METHOD_LABEL)[]).map((k, i) => <label key={k}><input type="radio" name="contactMethod" value={k} defaultChecked={i === 0} /> {METHOD_LABEL[k]}</label>)}</div>
      </fieldset>
      <div className="hp" aria-hidden="true"><label htmlFor="lf-website">Bu alanı boş bırakın</label><input id="lf-website" name="website" tabIndex={-1} autoComplete="off" /></div>

      <div>
        <label className="consent"><input type="checkbox" name="kvkk" required {...inv('kvkk')} /><span>Bilgilerimin talebimi yanıtlamak amacıyla işlenmesini kabul ediyorum. <Link to="/kvkk">KVKK aydınlatma metni</Link></span></label>
        {err('kvkk')}
      </div>
      <label className="consent"><input type="checkbox" name="marketing" /><span>BeeBak’tan kampanya ve duyuru iletileri almak istiyorum. (İsteğe bağlı)</span></label>

      <button type="submit" className="sbtn primary block" disabled={sending}>{sending ? 'Gönderiliyor…' : 'Erken Erişim Programına Katıl'}</button>
      <p className="fine" style={{ margin: 0 }}>Başvuru ücretsizdir; satın alma taahhüdü değildir. Cihazlar pilot üretim sırasına göre ulaştırılır, başvuru bir teslim tarihi sözü içermez.</p>
      {SITE.whatsapp && (
        <a className="sbtn wa block" href={whatsappHref(SITE.whatsapp, whatsappText(hives))} target="_blank" rel="noopener noreferrer" onClick={() => track('whatsapp_clicked', { place: 'lead_form' })}>
          <MessageCircle size={20} aria-hidden /> WhatsApp’tan Yaz
        </a>
      )}

      {state.kind === 'err' && (
        <div className="notice bad" role="alert"><AlertTriangle size={22} aria-hidden /><div><b>Başvurun gönderilemedi.</b> {state.text} İstersen <a href={`mailto:${SITE.email}`}>{SITE.email}</a> adresine de yazabilirsin.</div></div>
      )}
      {state.kind === 'mail' && (
        <div className="notice warn" role="status"><Mail size={22} aria-hidden /><div><b>Başvurun henüz gönderilmedi.</b> E-posta uygulaman açıldı; oradaki “Gönder” düğmesine bastığında başvurun bize ulaşır. Açılmadıysa <a href={`mailto:${SITE.email}`}>{SITE.email}</a> adresine yazabilirsin.</div></div>
      )}
      {!CAN_SEND && state.kind === 'idle' && <p className="fine" style={{ margin: 0 }}>Bu form, başvurunu e-posta uygulaman üzerinden {SITE.email} adresine gönderir.</p>}
    </form>
  )
}
