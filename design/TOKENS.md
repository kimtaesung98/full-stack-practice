# 디자인 토큰 설명 (`design/tokens.json`)

> 1단계 결과물. Stitch 화면 9개(`design/stitch/*.html`)에서 색·글꼴·간격·모서리 값을 뽑아 한 파일로 모았어요.
> 2단계(React)에서는 이 파일 하나만 보고 CSS 변수를 만들어요.

## 토큰이 뭐예요?

`#2F5BB7` 같은 값을 코드 곳곳에 직접 쓰는 대신, `color.light.primary-container`처럼 **이름**을 붙여 한 곳에 모아 둔 것이에요.
색을 바꾸고 싶으면 이 파일 한 줄만 고치면 앱 전체가 바뀌어요.

## 어떻게 뽑았나요?

1. 9개 HTML 안의 `tailwind-config`(Stitch가 넣어 둔 설정)를 비교했어요 → **9개 모두 완전히 같았어요.**
2. 그래서 "다른 값"은 설정이 아니라 **화면마다 직접 쓴 클래스**(`px-3`, `py-1.5`, `text-[22px]` 등)에서 나왔어요. 이걸 전부 세어서 하나로 통일했어요.

## 통일한 값 (화면마다 조금씩 달랐던 것)

| 구분 | Stitch 원본 | 통일한 값 | 이유 |
|---|---|---|---|
| 간격 | `py-1.5`, `gap-1.5` (6px) — 24곳 | `space.sm` 8px | 4px 격자 밖. 8px로 하면 작은 버튼 높이가 36px로 아이콘 버튼과 같아져요 |
| 간격 | `px-2.5`, `py-2.5` (10px) — 19곳 | `space.sm-plus` 12px | 4px 격자 밖 |
| 간격 | `gutter-*` 이름 + Tailwind 숫자(`px-4`, `p-3`)를 섞어 씀 | `space.*` 한 체계 (2·4·8·12·16·24·32·48) | 같은 16px을 두 이름으로 부르지 않게 |
| 아이콘 | 16·18·20·22px 네 가지 | `size.icon` sm 16 / md 20 / lg 24 | 18→20(글자 옆), 22→24(하단 탭) |
| 모서리 | 4·8·12·16·24·full 중 4px는 한 번도 안 씀 | 쓰임새 이름 5개 (`control` 8, `card` 12, `dialog` 16, `sheet` 24, `pill`) | 숫자보다 "어디에 쓰는지"로 고르게 |
| 그림자 | `shadow-xl` 2곳, `shadow-sm` 1곳(07 동의창) | `elevation.overlay` 하나 | 평소엔 그림자 없음, 뜨는 층만 |
| 글꼴 이름 | display·headline·title·body·label 5개 이름이 모두 Noto Sans KR | `font.family.sans` 하나 | 같은 글꼴을 다섯 번 부르지 않게 |
| 글꼴 굵기 | 08·09만 `font-medium`/`font-semibold`를 따로 덧붙임 | `typography.*` 안의 굵기만 사용 | 글자 스타일 하나에 굵기도 같이 정해져 있어요 |
| 색 | `accent` = `primary-container` = `#2F5BB7` (같은 색 다른 이름) | `primary-container`만 남김 | `accent`는 어느 화면에서도 안 씀 |
| 색 | 다크 `inverse-primary` `#2E5AB6` | `#2F5BB7` | 눈으로 구분 안 되는 차이 |

## 새로 제안한 값 (`[제안]` 표시)

Stitch 결과를 다크 모드로 렌더링해 보니(`*.dark.png`) 아래가 잘 안 보였어요. 원래 값은 라이트로 남겨 두고, 다크 값만 추가했어요.

- **일정 8색 (`color.event`)**: 다크 배경에서 대비가 2.1~3.4:1이라 ●■ 기호가 묻혀요(`02-calendar.dark.png`). 밝은 톤을 다크용으로 추가했어요(대비 10:1 이상).
- **성공·경고 색 (`success`, `warning`)**: Stitch에 다크 값이 없어 다크 화면에서도 밝은 초록 배지가 떠 있었어요. 다크용 값을 추가했어요.
- **터치 크기 (`size.touch-min` 44px)**: 카드 안 수정·삭제 버튼이 28px이라 손가락으로 누르기 작아요. 2단계에서 터치 영역을 넓혀요.

마음에 안 들면 `tokens.json`에서 해당 값만 바꾸면 돼요.

## 파일 구조

```
color.light.*  / color.dark.*   ← 같은 이름, 모드별 값 (primary, surface-container, success …)
color.event.<이름>.light/dark/symbol ← 일정 8색 + 기호(● ■ ▲ ◆ ♥ ✚ ★ ▼)
font.family / font.weight
typography.<스타일>              ← display-lg … label-sm, mono-md (크기·줄높이·자간·굵기)
space.*  radius.*  size.*  border.*  elevation.*  motion.*
```

형식은 W3C 디자인 토큰 초안(`$value`, `$type`)을 따랐어요. `{space.md}`처럼 중괄호는 "다른 토큰 값을 그대로 쓴다"는 뜻이에요.

## 2단계에서 쓰는 법 (미리 보기)

`color.light.primary` → `--color-primary`, `space.md` → `--space-md`처럼 CSS 변수로 바꾸고,
다크 모드에서는 `color.dark.*` 값으로 같은 변수를 덮어써요. 변환은 2단계에서 Claude Code가 해요.
