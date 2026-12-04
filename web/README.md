# web — 습관 트래커 React 앱 (2단계)

`design/stitch/`의 화면을 Vite + React + TypeScript로 옮기는 중이에요. 지금은 **01-habits(습관 탭)**만 있어요.

## 실행

```bash
cd web
npm install
npm run dev        # http://localhost:5173
npm run build      # 타입 검사 + 빌드 (dist/)
```

## 알아 둘 것

- **기록 이어짐:** 기존 앱과 같은 localStorage 키 `habit-tracker-v1`, 같은 state 구조(version 2)를 써요. 단, 데이터는 주소(origin)마다 따로라 `localhost:5173`에서는 빈 상태로 시작해요.
- **디자인 토큰:** `../design/tokens.json` → `src/styles/tokens.css` (자동 생성, `npm run tokens`). 색은 `--color-*`, 간격 `--space-*`, 글자 `.type-title-md` 같은 클래스로 써요.
- **라이트·다크:** 기기 설정을 따르고, 헤더의 달/해 버튼으로 바꾸면 기억해요(`habit-tracker-theme`).
- **API:** 서버 호출은 `src/lib/api.ts`에만 있어요. 기본은 **목 모드**(가짜 서버). 실제 서버를 쓰려면 `.env.local`에 `VITE_USE_MOCK=false`를 적고, 기존 앱 폴더에서 `npx wrangler dev`를 켜 두세요(`/api` → 8787로 넘김).
- **보안:** 사용자 입력은 React가 글자로만 넣어요. `dangerouslySetInnerHTML`은 쓰지 않아요.

## 구조

```
src/
  lib/        types · storage(localStorage) · date · habits(계산) · api(목 모드)
  hooks/      useAppState · useSync · useTheme · useToday
  components/ AppHeader · SyncBadge · BottomNav · HabitRow · DayCheck · StreakBadge
              HabitMark · WeekHeader · AddHabitPanel · DailyChart · RangeSegment · IconButton · Icon
  screens/    HabitsScreen
```
