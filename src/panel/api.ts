import { ApiError, mockRequest } from './mock'

/** VITE_API_URL tanımlı değilse panel demo modunda çalışır (veriler tarayıcıda tutulur). */
const BASE = (import.meta.env.VITE_API_URL as string | undefined)?.replace(/\/$/, '') ?? ''
export const DEMO = !BASE

const TOKEN_KEY = 'beebak-token'
export const getToken = () => sessionStorage.getItem(TOKEN_KEY)
export const setToken = (t: string | null) => (t ? sessionStorage.setItem(TOKEN_KEY, t) : sessionStorage.removeItem(TOKEN_KEY))

let onUnauthorized: () => void = () => {}
export const setUnauthorizedHandler = (fn: () => void) => { onUnauthorized = fn }

async function request<T>(method: string, path: string, body?: unknown): Promise<T> {
  try {
    if (DEMO) return (await mockRequest(method, path, body, getToken())) as T
    const res = await fetch(BASE + path, {
      method,
      headers: { ...(body ? { 'Content-Type': 'application/json' } : {}), ...(getToken() ? { Authorization: `Bearer ${getToken()}` } : {}) },
      body: body ? JSON.stringify(body) : undefined,
    })
    if (res.status === 204) return null as T
    const data = await res.json().catch(() => null)
    if (!res.ok) {
      const m = data?.message
      throw new ApiError(res.status, Array.isArray(m) ? m.join(', ') : m ?? `Sunucu hatası (${res.status})`)
    }
    return data as T
  } catch (e) {
    if (e instanceof ApiError) {
      if (e.status === 401 && !path.startsWith('/auth/login')) onUnauthorized()
      throw e
    }
    throw new ApiError(0, 'Sunucuya ulaşılamadı. Bağlantınızı kontrol edin.')
  }
}

export const api = {
  get: <T,>(path: string) => request<T>('GET', path),
  post: <T,>(path: string, body?: unknown) => request<T>('POST', path, body ?? {}),
  patch: <T,>(path: string, body: unknown) => request<T>('PATCH', path, body),
  del: <T,>(path: string) => request<T>('DELETE', path),
}

/** Sunucu sayfalı ({items}) veya düz dizi dönebilir; ikisini de diziye çevirir. */
export const items = <T,>(r: T[] | { items: T[] }): T[] => (Array.isArray(r) ? r : r.items)
