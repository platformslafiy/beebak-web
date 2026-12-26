/** Site formlarının gönderimi. Panel kodundan bağımsızdır (site paketini küçük tutmak için). */
const BASE = ((import.meta.env.VITE_API_URL as string | undefined) ?? '').replace(/\/$/, '')
/** API adresi tanımlı değilse formlar kayıt yapamaz; kullanıcı e-posta (ve varsa WhatsApp) ile yönlendirilir. */
export const HAS_API = !!BASE
/**
 * İsteğe bağlı form iletim servisi (ör. Web3Forms, FormSubmit): API yokken talebi doğrudan e-posta kutusuna iletir.
 * Adres ve varsa herkese açık form anahtarı ortam değişkeninden gelir; tanımlı değilse kullanılmaz.
 */
const RELAY = ((import.meta.env.VITE_FORM_ENDPOINT as string | undefined) ?? '').trim()
const RELAY_KEY = ((import.meta.env.VITE_FORM_ACCESS_KEY as string | undefined) ?? '').trim()
/** Talep, ziyaretçinin e-posta uygulamasına gerek kalmadan gönderilebiliyor mu? */
export const CAN_SEND = HAS_API || !!RELAY
export type Field = [label: string, value: string]
export const fieldLines = (fields: Field[]) => fields.filter(([, v]) => v).map(([l, v]) => `${l}: ${v}`)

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

/** Talebi önce BeeBak API'sine, o yoksa form iletim servisine gönderir. Yalnızca gerçekten teslim edildiyse ok döner. */
export async function sendForm(path: string, payload: Record<string, unknown>, subject: string, fields: Field[]): Promise<SubmitResult> {
  if (BASE) return postPublic(path, payload)
  if (!RELAY) return { ok: false, message: 'Form servisi henüz bağlı değil.' }
  const ctrl = new AbortController()
  const timer = setTimeout(() => ctrl.abort(), 20000)
  try {
    // Web3Forms `access_key` + `subject` bekler; FormSubmit ise `_` ile başlayan ayar alanlarını.
    const body: Record<string, string> = RELAY_KEY
      ? { access_key: RELAY_KEY, subject, from_name: 'BeeBak sitesi' }
      : { _subject: subject, _captcha: 'false', _template: 'table' }
    for (const [l, v] of fields) if (v) body[l] = v
    // Form verisi olarak gönderilir: tarayıcı ön istek (preflight) yapmaz, servis korumalarına takılma olasılığı azalır.
    const data = new FormData()
    for (const [k, v] of Object.entries(body)) data.append(k, v)
    const res = await fetch(RELAY, { method: 'POST', headers: { Accept: 'application/json' }, body: data, signal: ctrl.signal })
    const json = (await res.json().catch(() => null)) as { success?: boolean | string } | null
    if (res.ok && json && String(json.success) === 'true') return { ok: true }
    if (res.status === 429) return { ok: false, message: 'Kısa sürede çok fazla deneme yapıldı. Lütfen bir dakika sonra tekrar dene.' }
    return { ok: false, message: 'Form servisi talebi kabul etmedi.' }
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
