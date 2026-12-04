/// <reference types="vite/client" />

interface ImportMetaEnv {
  /** 'false' 면 실제 /api 사용. 그 외(없음 포함)는 목 모드 */
  readonly VITE_USE_MOCK?: string
}
