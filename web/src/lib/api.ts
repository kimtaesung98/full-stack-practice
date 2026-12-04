// 서버 호출은 모두 이 파일에서만 해요.
//
// 목 모드 (VITE_USE_MOCK, 기본 켜짐)
//   - 서버 없이 화면을 만들 수 있게 메모리 속 가짜 서버가 대답해요.
//   - 실제 서버를 쓰려면 web/.env.local 에 VITE_USE_MOCK=false 를 적고,
//     기존 앱 폴더에서 `npx wrangler dev`(8787)를 켜 두면 vite가 /api 를 넘겨줘요.
//
// 서버 API (기존 src/api/*)
//   GET  /api/auth/me   → { user } (로그인 안 했으면 401 + { user: null })
//   GET  /api/data      → { data, version, updated_at }
//   PUT  /api/data      { data, baseVersion } → { version } | 409 { data, version }
import { normalize } from './storage'
import type { AppState } from './types'

export const USE_MOCK = import.meta.env.VITE_USE_MOCK !== 'false'

export interface User {
  id: string
  email: string
  role?: string
}

export interface RemoteData {
  data: AppState | null
  version: number
}

export type PutResult = { ok: true; version: number } | { ok: false; conflict: RemoteData }

/** 네트워크가 끊겼거나 /api 가 없는 경우 */
export class ApiError extends Error {
  readonly status: number
  readonly offline: boolean
  constructor(message: string, status = 0, offline = false) {
    super(message)
    this.status = status
    this.offline = offline
  }
}

/* ---------------- 실제 서버 ---------------- */

async function request<T>(path: string, method = 'GET', body?: unknown): Promise<{ status: number; data: T }> {
  let res: Response
  try {
    res = await fetch('/api' + path, {
      method,
      credentials: 'same-origin',
      cache: 'no-store',
      headers: body ? { 'Content-Type': 'application/json' } : {},
      body: body ? JSON.stringify(body) : undefined,
    })
  } catch {
    throw new ApiError('offline', 0, true)
  }
  if (!(res.headers.get('Content-Type') || '').includes('application/json')) {
    throw new ApiError('API 서버가 없어요', res.status)
  }
  return { status: res.status, data: (await res.json()) as T }
}

const realApi = {
  async me(): Promise<User | null> {
    const r = await request<{ user: User | null }>('/auth/me')
    return r.data.user ?? null
  },
  async getData(): Promise<RemoteData> {
    const r = await request<{ data: unknown; version: number; message?: string }>('/data')
    if (r.status !== 200) throw new ApiError(r.data.message || '불러오기 실패', r.status)
    return { data: r.data.data ? normalize(r.data.data) : null, version: r.data.version }
  },
  async putData(data: AppState, baseVersion: number): Promise<PutResult> {
    const r = await request<{ version: number; data?: unknown; message?: string }>('/data', 'PUT', { data, baseVersion })
    if (r.status === 409) {
      return { ok: false, conflict: { data: r.data.data ? normalize(r.data.data) : null, version: r.data.version } }
    }
    if (r.status !== 200) throw new ApiError(r.data.message || '저장 실패', r.status)
    return { ok: true, version: r.data.version }
  },
}

/* ---------------- 목 서버 (메모리) ---------------- */

const wait = (ms = 250) => new Promise(r => setTimeout(r, ms))
const mockDb: { user: User; data: AppState | null; version: number } = {
  user: { id: 'mock-user', email: 'mock@example.com', role: 'user' },
  data: null,
  version: 0,
}
const clone = <T,>(v: T): T => structuredClone(v)

const mockApi: typeof realApi = {
  async me() {
    await wait()
    return clone(mockDb.user)
  },
  async getData() {
    await wait()
    return { data: mockDb.data ? clone(mockDb.data) : null, version: mockDb.version }
  },
  async putData(data, baseVersion) {
    await wait()
    if (baseVersion !== mockDb.version) {
      return { ok: false, conflict: { data: mockDb.data ? clone(mockDb.data) : null, version: mockDb.version } }
    }
    mockDb.data = clone(data)
    mockDb.version += 1
    return { ok: true, version: mockDb.version }
  },
}

export const api = USE_MOCK ? mockApi : realApi
