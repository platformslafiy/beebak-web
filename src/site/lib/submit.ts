/** Site formlarının gönderimi. Panel kodundan bağımsızdır (site paketini küçük tutmak için). */
const BASE = ((import.meta.env.VITE_API_URL as string | undefined) ?? '').replace(/\/$/, '')
/** API adresi tanımlı değilse formlar kayıt yapamaz; kullanıcı e-posta (ve varsa WhatsApp) ile yönlendirilir. */
export const HAS_API = !!BASE

export type SubmitResult = { ok: true } | { ok: false; message: string }

export async function postPublic(path: string, payload: Record<string, unknown>): Promise<SubmitResult> {
  if (!BASE) return { ok: false, message: 'Form servisi henüz bağlı değil.' }
  const ctrl = new AbortController()
  const timer = setTimeout(() => ctrl.abort(), 20000)
  try {
    const res = await fetch(BASE + path, { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(payload), signal: ctrl.signal })
    if (res.ok) return { ok: true }
    if (res.status === 429) return { ok: false, message: 'Kısa sürede çok fazla deneme yapıldı. Lütfen bir dakika sonra tekrar dene.' }
    if (res.status === 400) return { ok: false, message: 'Bilgilerin bir kısmı kabul edilmedi. Lütfen alanları kontrol et.' }
    return { ok: false, message: 'Sunucu şu anda yanıt veremiyor.' }
  } catch {
    return { ok: false, message: 'Bağlantı kurulamadı. İnternetini kontrol edip tekrar dene.' }
  } finally {
    clearTimeout(timer)
  }
}

export const mailtoHref = (to: string, subject: string, lines: string[]) =>
  `mailto:${to}?subject=${encodeURIComponent(subject)}&body=${encodeURIComponent(lines.filter(Boolean).join('\n'))}`

export const whatsappHref = (number: string, text: string) => `https://wa.me/${number}?text=${encodeURIComponent(text)}`
export const whatsappText = (hives?: number | string) =>
  `Merhaba, BeeBak hakkında bilgi almak istiyorum. ${hives ? `Yaklaşık ${hives} kovanım var. ` : ''}Bana uygun paket ve kazanç potansiyeli hakkında görüşebilir miyiz?`
