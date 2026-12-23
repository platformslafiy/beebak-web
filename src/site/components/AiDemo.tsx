import { useEffect, useRef, useState } from 'react'
import { Mic, Sparkles } from 'lucide-react'
import { track } from '../lib/analytics'

/** Hazır soru ve yanıtlar. Gerçek bir yapay zekâ servisine bağlı DEĞİLDİR; yalnızca örnek deneyimdir. */
const QA: { q: string; a: string }[] = [
  { q: 'Bugün kovanlarımda ne yapmalıyım?', a: 'Son üç gündür arılığında bal akışı artıyor. İzlenen iki kovanın ağırlık artışı diğerlerinden daha düşük. Bugün öncelikle bu kovanları kontrol etmeni öneriyorum.' },
  { q: '7 numaralı kovanda durum ne?', a: '7 numaralı kovanda ağırlık düşüşü hızlandı. Yem stokunu ve koloni durumunu kontrol et.' },
  { q: 'Bal hasadı için uygun zaman mı?', a: 'Tartılı kovanlarında ağırlık artışı son dört gündür yavaşladı. Bal akışı sona yaklaşıyor olabilir. Çerçevelerin sırlanma durumuna bakıp hasat zamanına sen karar ver.' },
  { q: 'Kovanım hasta mı?', a: 'Bunu kesin olarak söyleyemem. 12 numaralı kovanda sıcaklık olağan dışı değişti; bunun birçok nedeni olabilir. Kovanı kontrol etmeni, şüphe duyarsan veteriner hekime danışmanı öneririm.' },
]
type Msg = { who: 'user' | 'ai'; text: string; voice?: boolean }

export default function AiDemo({ compact }: { compact?: boolean }) {
  const [log, setLog] = useState<Msg[]>([{ who: 'user', text: QA[0].q }, { who: 'ai', text: QA[0].a }])
  const [busy, setBusy] = useState<'idle' | 'listening' | 'typing'>('idle')
  const box = useRef<HTMLDivElement>(null)
  const timers = useRef<ReturnType<typeof setTimeout>[]>([])
  useEffect(() => () => timers.current.forEach(clearTimeout), [])
  useEffect(() => { const el = box.current; if (el) el.scrollTop = el.scrollHeight }, [log, busy])

  const later = (fn: () => void, ms: number) => { timers.current.push(setTimeout(fn, ms)) }
  const ask = (i: number, voice = false) => {
    if (busy !== 'idle') return
    track('ai_demo_used', { kind: voice ? 'voice' : 'text', question: i + 1 })
    setLog((l) => [...l.slice(-6), { who: 'user', text: QA[i].q, voice }])
    setBusy('typing')
    later(() => { setLog((l) => [...l, { who: 'ai', text: QA[i].a }]); setBusy('idle') }, 900)
  }
  const voice = () => {
    if (busy !== 'idle') return
    setBusy('listening')
    later(() => { setBusy('idle'); ask(1, true) }, 1600)
  }

  return (
    <div className={'chat' + (compact ? ' compact' : '')}>
      <div className="chat-top"><Sparkles size={20} aria-hidden /> BeeBak AI <span className="tag honey">Örnek BeeBak AI deneyimi</span></div>
      <div className="chat-log" ref={box} role="log" aria-live="polite" aria-label="Örnek sohbet" tabIndex={0}>
        {log.map((m, i) => (
          <div key={i} className={'msg ' + m.who}>
            {m.voice && <small style={{ display: 'block', opacity: .8, fontSize: 13 }}>Sesli soru örneği</small>}
            {m.text}
          </div>
        ))}
        {busy === 'typing' && <div className="msg ai typing">BeeBak AI yazıyor…</div>}
        {busy === 'listening' && <div className="msg user" style={{ opacity: .85 }}>Dinleniyor… (örnek)</div>}
      </div>
      <div className="chat-q">
        <button type="button" className={'mic' + (busy === 'listening' ? ' on' : '')} onClick={voice} aria-label="Örnek sesli soru sor" title="Örnek sesli soru"><Mic size={24} aria-hidden /></button>
        {QA.map((x, i) => <button type="button" key={x.q} className="chip" onClick={() => ask(i)} disabled={busy !== 'idle'}>{x.q}</button>)}
        <p className="fine" style={{ margin: '6px 0 0', flexBasis: '100%' }}>Bu sohbet hazır örneklerden oluşur; canlı bir yapay zekâya bağlı değildir. BeeBak AI kesin teşhis koymaz.</p>
      </div>
    </div>
  )
}
