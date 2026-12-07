# API 요구사항 — 습관 트래커 백엔드

> 이 문서는 "프론트엔드(`web/`)가 서버에 무엇을 요구하는가"를 정리한 기준 문서예요.
> 백엔드를 만들거나(3단계), 목 서버를 늘리거나, 나중에 서버를 다른 곳으로 옮길 때 여기부터 봐요.
>
> - 만든 날: 2026-12-04 (stage-2 끝, stage-3 백엔드 준비)
> - 근거: `web/src/lib/api.ts`, `web/src/lib/storage.ts`, `web/src/lib/types.ts`, `web/src/hooks/useSync.ts`, `web/src/lib/habits.ts`, `design/stitch/01~09`, `docs/MASTER_PROMPT.md`(기존 Cloudflare 앱 구조)
> - 표시: ✅ 지금 코드가 이미 부름 · 🟡 화면은 있고 아직 안 부름 · ⚪ 선택(안 만들어도 됨)

---

## 0. 한눈에 보기

| # | 메서드 · 경로 | 쓰는 화면 | 상태 | 단계 |
|---|---|---|---|---|
| A1 | `GET /api/auth/me` | 앱 시작, 05 설정 | ✅ | A |
| A2 | `GET /api/data` | 01 습관 · 02 캘린더 · 03 챌린지 | ✅ | A |
| A3 | `PUT /api/data` | 01 · 02 · 03 · 05(지금 동기화) | ✅ | A |
| B1 | `POST /api/auth/signup` | 06 회원가입 | 🟡 | B |
| B2 | `POST /api/auth/login` | 06 로그인 | 🟡 | B |
| B3 | `POST /api/auth/logout` | 05 설정 | 🟡 | B |
| B4 | `DELETE /api/account` | 05 설정(계정 삭제) | 🟡 | B |
| C1 | `GET /api/admin/stats` | 08 관리자 | 🟡 | C |
| C2 | `GET /api/admin/users` | 08 관리자 | 🟡 | C |
| C3 | `PATCH /api/admin/users/:id` | 08 관리자(정지·관리자 지정) | 🟡 | C |
| C4 | `DELETE /api/admin/users/:id` | 08 관리자(삭제) | 🟡 | C |
| C5 | `GET /api/admin/log` | 08 관리자(작업 기록) | 🟡 | C |
| S1 | `POST /api/shares` | 04 공유 | ⚪ | 나중 |
| S2 | `GET /api/shares/:code` | 04 공유(불러오기) | ⚪ | 나중 |

서버를 부르지 않는 화면:

- **07 처음 시작 안내** — 동의 여부는 이 기기 localStorage에만 저장해요.
- **03 챌린지의 레벨·포인트·배지** — `habits[].done`과 `challenges[]`로 앱이 직접 계산해요. 서버에 따로 저장하지 않아요.
- **05 설정의 테마·배경·알림** — 지금은 기기별 설정이라 동기화하지 않아요(→ 7장 "정할 것" 참고).
- **05 설정의 JSON 내보내기·가져오기** — 브라우저 안에서 파일로 처리해요.
- **09 API 핸드오프** — 화면이 아니라 이 문서의 초안이에요.

**단계 뜻**

- **A (최소 동기화)**: 지금 `web/src/lib/api.ts`가 부르는 3개. 이것만 있으면 로그인된 사용자의 기기 간 동기화가 돼요.
- **B (계정)**: 로그인 화면(06)과 설정 화면(05)을 React로 옮길 때 필요해요.
- **C (관리자)**: 관리자 화면(08)을 옮길 때 필요해요.
- 기존 Cloudflare 앱(`habit-tracker-cloud/src/api/*`)에 A·B·C가 이미 있어요. 새로 만들 때는 **경로와 응답 모양을 이 문서에 맞추는 것**이 목표예요.

---

## 1. 공통 규칙

### 1-1. 주소와 형식

- 모든 API는 앱과 **같은 도메인의 `/api/*`** 아래에 둬요. (개발 중에는 vite가 `/api`를 `localhost:8787`로 넘겨요 — `web/vite.config.ts`)
- 요청·응답 본문은 모두 **JSON**이에요.
- **응답에는 항상 `Content-Type: application/json`** 을 붙여요. 오류 응답도 마찬가지예요.
  - 이유: `api.ts`는 JSON이 아닌 응답을 받으면 "API 서버가 없다"(정적 미리보기)로 판단하고 동기화 상태를 `local`로 바꿔요. 오류를 HTML로 돌려주면 이 판단이 틀어져요.
- 날짜 키는 `'YYYY-MM-DD'`(사용자 기기 시간대 기준), 시각은 ISO 8601(`2026-12-04T06:22:00Z`) 또는 유닉스 밀리초 중 하나로 통일해요. **이 문서는 ISO 8601을 써요.**

### 1-2. 인증

- **세션 쿠키** 방식이에요. 프론트는 `credentials: 'same-origin'`으로 쿠키를 자동으로 보내고, 토큰을 직접 다루지 않아요.
- 쿠키 조건: `HttpOnly; Secure; SameSite=Lax; Path=/`. 유효 기간은 기존 앱과 같게(예: 30일) 둬요.
- 로그인이 필요한 API에 쿠키가 없거나 만료면 **401**.
- 정지된 계정이면 **403** + `{ "message": "이용이 정지된 계정이에요", "code": "suspended" }`.

> Stitch 09 표에는 "Session Cookie / Bearer JWT"라고 적혀 있지만, 지금 코드는 쿠키만 써요. JWT는 모바일 앱처럼 쿠키를 못 쓰는 경우가 생기면 그때 추가해요.

### 1-3. 보안

- 쓰기 요청(`POST`·`PUT`·`PATCH`·`DELETE`)은 **`Origin` 헤더가 앱 도메인과 같을 때만** 받아요. 다르면 403.
- 비밀번호는 서버에서 해시(기존 앱: PBKDF2)로만 저장해요.
- 관리자 API(`/api/admin/*`)는 `role = 'admin'`만 쓸 수 있어요. 아니면 403.
- 관리자 API는 사용자의 **습관·일정 내용을 절대 돌려주지 않아요**. 개수와 용량만 보여줘요.

### 1-4. 오류 응답 모양

```json
{ "message": "사용자에게 그대로 보여줄 수 있는 한국어 문장", "code": "선택: 기계가 읽는 짧은 이름" }
```

- 프론트(`api.ts`)는 `message`를 그대로 화면에 써요. 그래서 **사용자에게 보여줘도 되는 문장**으로 적어요.
- 공통 상태 코드:

| 코드 | 뜻 | 프론트 동작 |
|---|---|---|
| 400 | 입력이 잘못됨 | 입력칸 아래 오류 표시 |
| 401 | 로그인 안 함 / 만료 | `local`(이 기기에만 저장) 상태로 전환 |
| 403 | 권한 없음 / 정지 / Origin 불일치 | 오류 표시, 관리자 화면은 "권한이 없어요" |
| 404 | 대상 없음 | 오류 표시 |
| 409 | 충돌 (버전, 중복 이메일 등) | 각 API 설명 참고 |
| 413 | 데이터가 너무 큼 | "저장 공간을 넘었어요" 표시 |
| 429 | 시도 횟수 초과 | "15분 뒤 다시 시도" 표시 |
| 5xx | 서버 오류 | `error` 상태, 로컬 데이터는 그대로 |
| (네트워크 실패) | 오프라인 | `offline` 상태, 로컬 데이터는 그대로 |

---

## 2. 데이터 모델

### 2-1. 사용자 데이터 = `AppState` 한 덩어리

서버는 사용자마다 **`AppState` JSON 하나와 버전 번호 하나**를 저장해요. 항목별 테이블로 쪼개지 않아요(지금 단계에서는).
이 구조는 localStorage `habit-tracker-v1` 키에 저장되는 것과 **완전히 같아요**(`web/src/lib/types.ts`).

```ts
interface AppState {
  version: 2                 // 데이터 형식 버전 (동기화 버전과 다름!)
  habits: Habit[]
  events: CalendarEvent[]
  annivs: Anniversary[]
  challenges: Challenge[]
}

interface Habit {
  id: string                 // 기기에서 만든 id (uid())
  name: string
  created: 'YYYY-MM-DD' | '' // 옛 데이터는 빈 문자열
  done: Record<'YYYY-MM-DD', true>  // 체크한 날만 키가 있음
}

interface CalendarEvent {
  id: string
  date: 'YYYY-MM-DD'
  time: string               // 'HH:MM' 또는 ''
  title: string
  c: number                  // 색 번호 0–7 (기호와 짝)
  done: boolean
}

interface Anniversary {      // 매년 반복하는 내 기념일
  id: string
  md: 'MM-DD'
  title: string
}

interface Challenge {
  id: string
  habitId: string            // habits[].id
  target: number             // 1 이상
  start: 'YYYY-MM-DD'
  end: 'YYYY-MM-DD'
}
```

예시:

```json
{
  "version": 2,
  "habits": [
    { "id": "m4a1b2c3x9", "name": "물 마시기 500ml", "created": "2026-11-20",
      "done": { "2026-12-02": true, "2026-12-03": true } }
  ],
  "events": [
    { "id": "m4a1b2d4k2", "date": "2026-12-05", "time": "10:00", "title": "주말 독서 모임", "c": 4, "done": false }
  ],
  "annivs": [ { "id": "m4a1b2e5p1", "md": "03-18", "title": "결혼기념일" } ],
  "challenges": [
    { "id": "m4a1b2f6q7", "habitId": "m4a1b2c3x9", "target": 21, "start": "2026-11-20", "end": "2026-12-10" }
  ]
}
```

> Stitch 09 표에 있는 `logs[]`는 실제 구조에 없어요. 체크 기록은 `habits[].done` 안에 들어 있어요.

### 2-2. 서버가 해야 하는 검사

서버는 데이터를 **해석하지 않고 저장**해도 되지만, 아래는 꼭 검사해요. 프론트의 `normalize()`(`storage.ts`)와 같은 규칙이에요.

| 항목 | 규칙 | 어기면 |
|---|---|---|
| 전체 | JSON 객체, `habits`가 배열 | 400 |
| 크기 | 직렬화 후 **1 MB 이하** (값은 정할 것) | 413 |
| `annivs[].md` | `^\d{2}-\d{2}$` | 그 항목 버림 또는 400 |
| `challenges[]` | `habitId`·`start`·`end` 있어야 함 | 그 항목 버림 또는 400 |
| `events[].c` | 0–7 정수 | 프론트가 고쳐 읽음 |

어느 쪽이든 프론트는 받은 데이터를 `normalize()`로 한 번 더 정리해서 써요.

### 2-3. 사용자(계정)

| 필드 | 형식 | 설명 |
|---|---|---|
| `id` | string | 서버가 만든 id |
| `email` | string | 소문자로 저장, 중복 불가 |
| `role` | `'user' \| 'admin'` | |
| `status` | `'active' \| 'suspended'` | 정지되면 로그인·동기화 불가 |
| `createdAt` | ISO 8601 | 가입일 |
| `lastActiveAt` | ISO 8601 | 마지막 API 사용 (관리자 화면용) |

### 2-4. 서버 테이블 (참고)

기존 앱 D1 기준. 새로 만들 때도 이 정도면 충분해요.

```
users      (id, email, password_hash, role, status, created_at, last_active_at)
sessions   (id, user_id, expires_at)
user_data  (user_id, data_json, version, updated_at, record_count, record_bytes)
admin_log  (id, created_at, admin_id, action, target_user_id, target_email)
```

`record_count`·`record_bytes`는 `PUT /api/data`에서 저장할 때 같이 계산해 두면 관리자 목록에서 JSON을 다시 열 필요가 없어요.

---

## 3. A단계 — 동기화 (지금 코드가 부르는 것)

### 동기화 흐름 (`web/src/hooks/useSync.ts`)

```
앱 시작
  └─ GET /api/auth/me
       ├─ user 없음 → 'local' (이 기기에만 저장, 끝)
       └─ user 있음 → GET /api/data
              └─ 로컬과 서버 데이터를 id 기준으로 합침 (mergeState)
                   └─ 달라졌으면 PUT /api/data { data, baseVersion }
                        ├─ 200 → 'synced'
                        └─ 409 → 서버 것과 다시 합쳐서 한 번 더 PUT
이후 데이터가 바뀔 때마다 1.2초 뒤 PUT /api/data
```

합치기 규칙(`mergeState`, 프론트가 함):

- 목록은 **id 기준 합집합**. 같은 id면 로컬 우선.
- 습관의 `done`은 양쪽 체크를 **모두 합침**.
- 그래서 **지운 항목이 다른 기기에서 되살아날 수 있어요.** (알려진 한계 — 7장 tombstone)

서버는 합치기를 하지 않아요. **버전이 맞으면 저장, 안 맞으면 409**만 하면 돼요.

### A1. `GET /api/auth/me` — 내가 누구인지 ✅

- 인증: 선택 (없어도 됨)
- 응답 200 (로그인함):
  ```json
  { "user": { "id": "u_123", "email": "minji@habit.kr", "role": "user" } }
  ```
- 응답 401 (로그인 안 함): `{ "user": null }`
  - 200 + `{ "user": null }`로 돌려줘도 프론트는 같게 처리해요.
- 정지된 계정: 403 `{ "user": null, "message": "...", "code": "suspended" }` 🟡 (프론트 처리 추가 예정)
- 05 설정 화면용으로 `status`, `createdAt`을 더 넣어도 돼요(프론트는 모르는 필드를 무시해요).

### A2. `GET /api/data` — 내 기록 받기 ✅

- 인증: 필수
- 응답 200:
  ```json
  { "data": { "version": 2, "habits": [], "events": [], "annivs": [], "challenges": [] },
    "version": 7,
    "updated_at": "2026-12-04T06:22:00Z" }
  ```
- 처음 가입해서 저장한 적이 없으면 `{ "data": null, "version": 0, "updated_at": null }`.
- 오류: 401, 403(정지), 5xx

### A3. `PUT /api/data` — 내 기록 저장 ✅

- 인증: 필수
- 요청:
  ```json
  { "data": { "version": 2, "habits": [...], "events": [...], "annivs": [...], "challenges": [...] },
    "baseVersion": 7 }
  ```
  - `baseVersion` = 이 기기가 마지막으로 본 서버 버전
- 처리:
  1. `baseVersion`이 서버의 현재 `version`과 **같으면** 저장하고 `version + 1`.
  2. **다르면** 저장하지 않고 409.
  - 1·2는 한 번에(원자적으로) 해야 해요. 예: `UPDATE user_data SET ..., version = version + 1 WHERE user_id = ? AND version = ?` 후 바뀐 줄 수 확인.
- 응답 200: `{ "version": 8, "updated_at": "2026-12-04T06:22:01Z" }`
- 응답 409 (다른 기기가 먼저 저장):
  ```json
  { "message": "다른 기기에서 먼저 저장했어요", "data": { ...서버 최신 AppState... }, "version": 9 }
  ```
  - **409에 서버 최신 `data`와 `version`을 꼭 담아요.** 프론트가 이걸로 합친 뒤 다시 보내요.
- 그 밖의 오류: 400(형식), 401, 403, 413(크기 초과)

---

## 4. B단계 — 계정 (06 로그인, 05 설정)

### B1. `POST /api/auth/signup` — 회원가입

- 요청: `{ "email": "minji@habit.kr", "password": "8~128자" }`
- 응답 200: `{ "user": { "id", "email", "role" } }` + `Set-Cookie`(바로 로그인 상태)
- 오류:
  - 400 이메일 형식 / 비밀번호 길이(8–128자) — `"8자 이상 128자 이하로 입력해 주세요."`
  - 409 `"이미 가입된 이메일이에요"`
- 가입 직후 프론트는 A1→A2→A3 흐름을 다시 돌려 **이 기기 기록을 서버에 올려요.**

### B2. `POST /api/auth/login` — 로그인

- 요청: `{ "email", "password" }`
- 응답 200: `{ "user": { "id", "email", "role" } }` + `Set-Cookie`
- 오류:
  - 401 `"비밀번호가 맞지 않아요. 다시 확인해 주세요."` (이메일이 없을 때도 **같은 문장**으로 — 가입 여부를 알려주지 않게)
  - 403 `"이용이 정지된 계정이에요"` (`code: "suspended"`)
  - 429 `"시도 횟수를 넘었어요. 15분 뒤 다시 시도해 주세요"` (`Retry-After` 헤더 권장)
- 06 화면의 "오류 상태 미리보기" 4개(비밀번호 오류 · 15분 대기 · 중복 이메일 · 정지된 계정)가 B1·B2 오류와 하나씩 맞아요.

### B3. `POST /api/auth/logout` — 로그아웃

- 인증: 있으면 세션 삭제
- 응답 200: `{ "ok": true }` + 쿠키 만료(`Max-Age=0`)
- 네트워크 오류여도 프론트는 로그아웃 상태(`habit-tracker-sync`의 `user: null`)로 바꿔요. **로컬 기록은 지우지 않아요.**

### B4. `DELETE /api/account` — 계정 삭제

- 인증: 필수
- 요청: `{ "confirm": true }` (실수 방지. 비밀번호 재입력을 받을지는 7장에서 정함)
- 처리: 사용자·세션·`user_data` 삭제, 쿠키 만료
- 응답 200: `{ "deleted": true }`
- 오류: 401, 409 `"유일한 관리자 계정은 삭제할 수 없어요"`
- 로컬 기록은 그대로 남아요(오프라인 우선). 지울지는 프론트에서 따로 물어요.

---

## 5. C단계 — 관리자 (08)

모두 `role = 'admin'` 필수. 아니면 403 `"권한이 없어요"` → 08 화면의 "권한 없음" 상태.

### C1. `GET /api/admin/stats`

- 응답 200:
  ```json
  { "totalUsers": 1284, "active7d": 842, "signedUpToday": 19, "suspendedUsers": 7,
    "signups30d": [ { "date": "2026-11-05", "count": 12 }, ... ] }
  ```
  - `signups30d`는 기존 앱의 "30일 가입 그래프"용이에요.

### C2. `GET /api/admin/users`

- 쿼리: `q`(이메일 검색), `status`(`all|active|suspended`), `sort`(`recent|joined|records`), `page`(1부터), `pageSize`(기본 20, 최대 100)
- 응답 200:
  ```json
  { "items": [ { "id": "u_1", "email": "minji@habit.kr", "createdAt": "2025-08-12T...", "lastActiveAt": "...",
                 "status": "active", "role": "admin", "recordCount": 142, "recordBytes": 39322, "isSelf": true } ],
    "total": 1284, "page": 1, "pageSize": 20 }
  ```
  - `isSelf`: 08 화면에서 "본인" 행의 버튼을 끄는 데 써요.
  - **습관·일정 내용은 절대 넣지 않아요.**

### C3. `PATCH /api/admin/users/:id`

- 요청: `{ "action": "suspend" | "unsuspend" | "grant_admin" | "revoke_admin" }`
- 응답 200: `{ "ok": true, "user": { ...C2 항목 한 개... } }`
- 처리: 정지하면 그 사용자의 세션을 모두 지워요. 작업마다 `admin_log`에 한 줄 남겨요.
- 오류: 400 `"본인 계정은 바꿀 수 없어요"`, 404 대상 없음

### C4. `DELETE /api/admin/users/:id`

- 응답 200: `{ "ok": true }`
- 오류: 400 본인 삭제 불가, 404, 409 마지막 관리자
- `admin_log`에 기록 (`target_email`을 남겨서 삭제 후에도 누구였는지 보이게)

> Stitch 09는 상태 변경과 삭제를 `action` 하나로 묶었지만, 삭제는 되돌릴 수 없어서 `DELETE`로 나눴어요.

### C5. `GET /api/admin/log`

- 쿼리: `page`, `pageSize`
- 응답 200:
  ```json
  { "logs": [ { "id": 31, "createdAt": "2026-12-02T00:15:00Z", "adminEmail": "minji@habit.kr",
                "action": "suspend", "targetEmail": "spam.bot@mail.kr" } ],
    "total": 58, "page": 1, "pageSize": 20 }
  ```

---

## 6. 선택 — 공유 (04)

**지금 기존 앱은 서버 없이 공유해요.** 일정을 압축한 코드(`HE1…`)와 링크(`#s=…`)를 브라우저에서 만들어요. 그래서 04 화면은 **서버 없이도 완성할 수 있어요.**

Stitch 04 화면의 짧은 코드(`HBT-2026-9X4K`, `habit.kr/s/9X4K`)와 만료일을 쓰려면 서버가 필요해요. 그때 아래를 만들어요.

### S1. `POST /api/shares` ⚪

- 인증: 필수
- 요청: `{ "startDate": "2026-12-01", "endDate": "2026-12-31", "hideTitles": true, "events": [ ...그 기간 일정 ... ] }`
  - 프론트가 기간·숨기기를 적용한 **결과만** 보내요(서버가 전체 기록을 보지 않게).
- 응답 200: `{ "shareCode": "9X4K", "shareUrl": "https://.../s/9X4K", "expiresAt": "..." }`
- 오류: 400 날짜 범위 잘못됨

### S2. `GET /api/shares/:code` ⚪

- 인증: 없음
- 응답 200: `{ "ownerLabel": "지현님", "startDate", "endDate", "events": [...] }` (읽기 전용)
- 오류: 404 `"없거나 만료된 공유 코드예요"`

> 서버 공유를 넣으면 **서버로 보내는 데이터가 늘어나요.** 그때 07 동의 화면과 개인정보 문구를 같이 고쳐야 해요(마스터 프롬프트 원칙).

---

## 7. 정할 것 / 알려진 한계

| # | 내용 | 지금 | 제안 |
|---|---|---|---|
| 1 | 삭제가 다른 기기에 전달 안 됨 | 합집합이라 되살아남 | `deleted: { [id]: 지운시각 }` tombstone을 `AppState`에 추가 (형식 버전 3) |
| 2 | 설정(테마·배경·알림) 동기화 | 기기별 | 당분간 기기별 유지. 필요하면 `AppState.settings` 추가 |
| 3 | `PUT /api/data` 크기 제한 | 미정 | 1 MB로 시작 |
| 4 | 계정 삭제 시 비밀번호 재확인 | `confirm: true`만 | 비밀번호 재확인 추가 권장 |
| 5 | 비밀번호 변경·찾기 | 없음 | 이메일 발송 서비스 정해지면 B단계에 추가 |
| 6 | 공유 방식 | 클라이언트 코드 | S1·S2는 서버 단계가 안정된 뒤 |
| 7 | 응답 시각 필드 이름 | `updated_at`(snake) 섞여 있음 | 새 필드는 camelCase, `updated_at`은 기존 호환으로 유지 |

### Stitch 09 표와 다른 점 (이 문서가 기준)

| Stitch 09 | 이 문서 | 이유 |
|---|---|---|
| `logs[]` | 없음 (`habits[].done`) | 실제 데이터 구조에 맞춤 |
| `settings`를 PUT에 포함 | 포함 안 함 | 지금 설정은 기기별 (7-2) |
| `sinceVersion` 증분 받기 | 항상 전체 받기 | 데이터가 작아서 전체가 단순함 |
| `Bearer JWT`, `sessionToken` 응답 | 쿠키만 | 프론트가 토큰을 안 다룸 |
| `newVersion`, `syncedAt` | `version`, `updated_at` | `api.ts`가 이미 쓰는 이름 |
| 503 네트워크 오류 | fetch 실패 = 오프라인 | 브라우저에서는 응답 자체가 없음 |
| 관리자 `delete`를 `action`에 포함 | `DELETE` 분리 | 되돌릴 수 없는 작업 구분 |

---

## 8. 목 서버(`VITE_USE_MOCK`)가 따라야 할 것

- 목 서버(`api.ts`의 `mockApi`)는 **이 문서의 응답 모양을 그대로** 흉내 내요. 화면은 목과 실제를 구분하지 않아야 해요.
- 지금 목이 하는 것: A1(항상 로그인된 `mock@example.com`), A2, A3(버전 비교 후 409).
- 화면을 옮길 때마다 목에 추가할 것:
  - 06 로그인 → B1·B2 (특정 이메일로 401·403·409·429를 흉내 내면 오류 화면 확인이 쉬워요)
  - 05 설정 → B3·B4
  - 08 관리자 → C1~C5 (가짜 사용자 20명 정도)

---

## 9. 다음 단계와의 연결 (커리큘럼 메모)

- **백엔드 단계**: A → B → C 순서로 만들고, 단계마다 `VITE_USE_MOCK=false`로 실제 서버에 붙여 확인해요.
- **테스트**: 각 API마다 "정상 1개 + 오류 상태 코드별 1개"를 최소 테스트로 둬요(위 표가 그대로 테스트 목록이에요).
- **나중(Kafka 등 메시지 큐 단계)**: `PUT /api/data`가 성공할 때 `data.saved { userId, version, recordCount }`, 관리자 작업 때 `admin.action { ... }` 같은 이벤트를 내보내는 지점이 자연스러운 연결점이에요. 지금은 만들지 않고 자리만 적어 둬요.
