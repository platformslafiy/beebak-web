import { createContext, ReactNode, useCallback, useContext, useEffect, useRef, useState } from 'react'
import JsBarcode from 'jsbarcode'
import { api, getToken, setToken, setUnauthorizedHandler } from './api'
import { Permission, STATUS_TONE, STATUS_TR, User } from './types'

// ---- oturum
interface AuthCtx {
  user: User | null; loading: boolean
  login: (email: string, password: string) => Promise<void>; logout: () => void
  can: (p: Permission) => boolean; isAdmin: boolean
}
const Ctx = createContext<AuthCtx>(null!)
export const useAuth = () => useContext(Ctx)

export function AuthProvider({ children }: { children: ReactNode }) {
  const [user, setUser] = useState<User | null>(null)
  const [loading, setLoading] = useState(!!getToken())
  const logout = useCallback(() => { setToken(null); setUser(null) }, [])
  useEffect(() => {
    setUnauthorizedHandler(logout)
    if (!getToken()) return
    api.get<User>('/auth/me').then(setUser).catch(logout).finally(() => setLoading(false))
  }, [logout])
  const login = async (email: string, password: string) => {
    const r = await api.post<{ accessToken: string; user: User }>('/auth/login', { email, password })
    if (r.user.role === 'CUSTOMER') throw new Error('Arıcı hesapları mobil uygulamadan giriş yapar')
    setToken(r.accessToken); setUser(r.user)
  }
  const isAdmin = user?.role === 'ADMIN'
  const can = (p: Permission) => !!user && (isAdmin || user.permissions.includes(p))
  return <Ctx.Provider value={{ user, loading, login, logout, can, isAdmin }}>{children}</Ctx.Provider>
}

// ---- veri çekme
export function useData<T>(path: string | null, deps: unknown[] = []) {
  const [data, setData] = useState<T | null>(null)
  const [error, setError] = useState('')
  const [tick, setTick] = useState(0)
  useEffect(() => {
    if (!path) return
    let alive = true
    setError('')
    api.get<T>(path).then((d) => alive && setData(d)).catch((e: Error) => alive && setError(e.message))
    return () => { alive = false }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [path, tick, ...deps])
  return { data, error, reload: () => setTick((t) => t + 1) }
}

// ---- küçük bileşenler
export const tr = (k?: string | null) => (k ? STATUS_TR[k] ?? k : '—')
export const Pill = ({ v }: { v: string }) => <span className={'pill ' + (STATUS_TONE[v] ?? '')}>{tr(v)}</span>
export const money = (n: number | undefined | null, cur = 'USD') => (n == null ? '—' : new Intl.NumberFormat('tr-TR', { style: 'currency', currency: cur, maximumFractionDigits: 0 }).format(n))
export const date = (iso?: string | null) => (iso ? new Date(iso.length === 10 ? iso + 'T12:00:00' : iso).toLocaleDateString('tr-TR') : '—')

export function Field({ label, hint, children }: { label: string; hint?: string; children: ReactNode }) {
  return <label className="field"><span>{label}</span>{children}{hint && <small>{hint}</small>}</label>
}

export function Modal({ title, onClose, children }: { title: string; onClose: () => void; children: ReactNode }) {
  useEffect(() => {
    const h = (e: KeyboardEvent) => e.key === 'Escape' && onClose()
    window.addEventListener('keydown', h)
    return () => window.removeEventListener('keydown', h)
  }, [onClose])
  return (
    <div className="modal-bg" onMouseDown={(e) => e.target === e.currentTarget && onClose()}>
      <div className="modal" role="dialog" aria-modal="true" aria-label={title}>
        <h2>{title}</h2>
        {children}
      </div>
    </div>
  )
}

export function Barcode({ value }: { value: string }) {
  const ref = useRef<SVGSVGElement>(null)
  useEffect(() => {
    if (ref.current && value) JsBarcode(ref.current, value, { format: 'CODE128', height: 56, width: 1.6, fontSize: 15, margin: 6, lineColor: '#113c33' })
  }, [value])
  return <div className="barcode-box"><svg ref={ref} role="img" aria-label={`Barkod ${value}`} /></div>
}

export function ErrorBox({ error }: { error?: string }) {
  return error ? <div className="alert err" role="alert" style={{ marginBottom: 14 }}>{error}</div> : null
}

/** Küçük, bağımsız form durumu yardımcıları */
export function useForm<T extends object>(initial: T) {
  const [v, setV] = useState<T>(initial)
  const set = <K extends keyof T>(k: K, val: T[K]) => setV((p) => ({ ...p, [k]: val }))
  const bind = <K extends keyof T>(k: K) => ({
    value: (v[k] ?? '') as string | number,
    onChange: (e: { target: { value: string; type?: string } }) => set(k, (e.target.type === 'number' ? (e.target.value === '' ? 0 : Number(e.target.value)) : e.target.value) as T[K]),
  })
  const check = <K extends keyof T>(k: K) => ({ checked: !!v[k], onChange: (e: { target: { checked: boolean } }) => set(k, e.target.checked as T[K]) })
  return { v, setV, set, bind, check }
}

export async function run(fn: () => Promise<unknown>, setError: (s: string) => void) {
  try { setError(''); await fn(); return true } catch (e) { setError((e as Error).message); return false }
}
