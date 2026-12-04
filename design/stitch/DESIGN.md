---
name: "습관 트래커 — Calm Cobalt"
description: "차분하고 정돈된 모바일 우선 습관 관리 PWA를 위한 라이트·다크 겸용 디자인 시스템이에요."
---

## Overview

**습관 트래커**는 매일의 작은 루틴을 부담 없이 기록하고 돌아보는 차분한 일상 도구예요. 불필요한 장식이나 자극적인 네온 색상을 덜어내고, 안정감 있는 코발트 블루 단일 포인트와 넉넉한 여백, 부드럽게 둥근 카드 레이아웃으로 매일 열어도 피로하지 않은 화면을 만들어요. 모든 화면은 라이트 모드와 다크 모드를 모두 지원하며, 색맹·저시력 사용자도 직관적으로 구분할 수 있도록 색상과 함께 반드시 기호(`● ■ ▲ ◆ ♥ ✚ ★ ▼`) 또는 텍스트 라벨을 함께 표기해요.

## Colors

단일 포인트 컬러인 코발트 블루(`#2F5BB7`)를 중심으로 차분한 쿨 알라배스터 라이트 표면(`#FAF8FF`)과 깊은 슬레이트 다크 표면(`#111319`)을 구성했어요. 상태 및 일정 구분용 컬러는 반드시 대응하는 기호나 텍스트와 함께 사용해요.

- **Primary / Accent:** 주요 버튼, 활성 탭, 달성 체크박스, 진행률 바 등 핵심 행동 유도에만 절제해서 사용해요.
- **Surfaces:** `surface` → `surface-container-low` → `surface-container` 단계의 톤 레이어로 카드와 시트를 구분해요.
- **Event & Status Colors:** 캘린더 일정 8색(`evt-1`~`evt-8`)과 동기화·경고 상태 색상은 항상 기호(`●■▲◆♥✚★▼`) 또는 상태 텍스트와 짝지어 표시해요.

```yaml
colors:
  accent: "#2F5BB7"
  success: "#1E6F50"
  on-success: "#FFFFFF"
  success-container: "#D6F2E5"
  on-success-container: "#0B3D29"
  warning: "#9A5B00"
  on-warning: "#FFFFFF"
  warning-container: "#FFE8C7"
  on-warning-container: "#4A2900"
  evt-cobalt: "#1E469E"
  evt-pine: "#155B40"
  evt-amber: "#925300"
  evt-crimson: "#BA1A1A"
  evt-plum: "#6B4C9A"
  evt-teal: "#18757E"
  evt-coral: "#A8421D"
  evt-slate: "#505E82"
  light:
    primary: "#08429E"
    on-primary: "#FFFFFF"
    primary-container: "#2F5BB7"
    on-primary-container: "#CED9FF"
    secondary: "#505E82"
    on-secondary: "#FFFFFF"
    secondary-container: "#C6D4FF"
    on-secondary-container: "#4D5B7F"
    tertiary: "#743600"
    on-tertiary: "#FFFFFF"
    tertiary-container: "#984900"
    on-tertiary-container: "#FFD0B4"
    error: "#BA1A1A"
    on-error: "#FFFFFF"
    error-container: "#FFDAD6"
    on-error-container: "#93000A"
    background: "#FAF8FF"
    on-background: "#1A1B21"
    surface: "#FAF8FF"
    surface-dim: "#D9D9E2"
    surface-bright: "#FAF8FF"
    surface-container-lowest: "#FFFFFF"
    surface-container-low: "#F3F3FB"
    surface-container: "#EDEDF6"
    surface-container-high: "#E8E7F0"
    surface-container-highest: "#E2E2EA"
    on-surface: "#1A1B21"
    surface-variant: "#E0E2F0"
    on-surface-variant: "#434652"
    outline: "#747783"
    outline-variant: "#C3C6D4"
    inverse-surface: "#2F3036"
    inverse-on-surface: "#F0F0F8"
    inverse-primary: "#B1C5FF"
  dark:
    primary: "#B1C5FF"
    on-primary: "#002C71"
    primary-container: "#2F5BB7"
    on-primary-container: "#CED9FF"
    secondary: "#B8C6F0"
    on-secondary: "#212F51"
    secondary-container: "#3B486C"
    on-secondary-container: "#AAB8E1"
    tertiary: "#FFB688"
    on-tertiary: "#512400"
    tertiary-container: "#984900"
    on-tertiary-container: "#FFD0B4"
    error: "#FFB4AB"
    on-error: "#690005"
    error-container: "#93000A"
    on-error-container: "#FFDAD6"
    background: "#111319"
    on-background: "#E2E2EA"
    surface: "#111319"
    surface-dim: "#111319"
    surface-bright: "#37393F"
    surface-container-lowest: "#0C0E14"
    surface-container-low: "#1A1B21"
    surface-container: "#1E1F25"
    surface-container-high: "#282A30"
    surface-container-highest: "#33343B"
    on-surface: "#E2E2EA"
    surface-variant: "#434652"
    on-surface-variant: "#C3C6D4"
    outline: "#8D909D"
    outline-variant: "#434652"
    inverse-surface: "#E2E2EA"
    inverse-on-surface: "#2F3036"
    inverse-primary: "#2E5AB6"
```

## Typography

한글 가독성이 뛰어난 **Noto Sans KR**을 제목과 본문에 사용하고, 날짜·달성률·공유 코드·통계 수치에는 고정폭 **IBM Plex Mono**를 사용해 숫자가 흔들리지 않고 정갈하게 정렬되도록 해요. 모든 숫자 데이터에는 `tabular-nums`를 적용해요.

```yaml
typography:
  display-lg:
    fontFamily: "Noto Sans KR"
    fontSize: 36px
    fontWeight: 700
    lineHeight: 44px
    letterSpacing: -0.5px
  display-lg-mobile:
    fontFamily: "Noto Sans KR"
    fontSize: 28px
    fontWeight: 700
    lineHeight: 36px
    letterSpacing: -0.4px
  headline-lg:
    fontFamily: "Noto Sans KR"
    fontSize: 24px
    fontWeight: 700
    lineHeight: 32px
    letterSpacing: -0.3px
  headline-md:
    fontFamily: "Noto Sans KR"
    fontSize: 20px
    fontWeight: 700
    lineHeight: 28px
    letterSpacing: -0.2px
  title-md:
    fontFamily: "Noto Sans KR"
    fontSize: 16px
    fontWeight: 600
    lineHeight: 24px
    letterSpacing: -0.1px
  body-md:
    fontFamily: "Noto Sans KR"
    fontSize: 14px
    fontWeight: 400
    lineHeight: 22px
    letterSpacing: 0px
  body-sm:
    fontFamily: "Noto Sans KR"
    fontSize: 12px
    fontWeight: 400
    lineHeight: 18px
    letterSpacing: 0px
  label-lg:
    fontFamily: "Noto Sans KR"
    fontSize: 14px
    fontWeight: 600
    lineHeight: 20px
    letterSpacing: 0px
  label-sm:
    fontFamily: "Noto Sans KR"
    fontSize: 11px
    fontWeight: 500
    lineHeight: 16px
    letterSpacing: 0.1px
  mono-md:
    fontFamily: "IBM Plex Mono"
    fontSize: 13px
    fontWeight: 500
    lineHeight: 18px
    letterSpacing: 0px
```

## Layout & Spacing

모바일 앱 화면은 **375px** 기준 단일 컬럼 플루이드 그리드로 구성하고, 좌우 여백 `16px`(`gutter-md`)을 유지해요. 하단 5탭 내비게이션(`습관`, `캘린더`, `챌린지`, `공유`, `설정`)을 고정 배치하고, 관리자 대시보드(1280px)와 개발자 핸드오프 표는 데스크톱 다단 그리드 및 반응형 테이블로 확장해요. 4px/8px 배수 간격 체계를 엄격히 지켜요.

```yaml
spacing:
  gutter-xs: 4px
  gutter-sm: 8px
  gutter-md: 16px
  gutter-lg: 24px
  gutter-xl: 32px
  section: 24px
  page-margin: 16px
```

## Elevation & Depth

무거운 드롭 섀도우 대신 **톤 레이어(Tonal layers)**와 **1px 저대비 외곽선(`outline-variant`)**으로 카드의 위계를 표현해요. 바텀 시트나 확인 다이얼로그처럼 화면 위에 뜨는 레이어에만 은은한 앰비언트 그림자를 더해 깊이감을 주어요.

## Shapes

부드럽고 단정한 **Crisp Tactile** 모서리 체계를 사용해요. 외곽 카드는 `12px(md)` 또는 `16px(lg)`을 사용하고, 내부 입력창과 작은 체크박스는 `8px(DEFAULT)`로 한 단계 낮춰 중첩 시에도 정돈된 인상을 유지해요. 필터 칩과 상태 배지는 `9999px(full)` 캡슐 형태를 사용해요.

```yaml
rounded:
  sm: 4px
  DEFAULT: 8px
  md: 12px
  lg: 16px
  xl: 24px
  full: 9999px
```

## Motion & Micro-interaction

체크박스 탭이나 토글 전환은 `100ms` 이내로 즉각 반응하고, 바텀 시트와 모달 진입은 `220ms` 감속 곡선으로 차분하게 열려요. `prefers-reduced-motion`을 존중하며 레이아웃을 흔드는 애니메이션은 사용하지 않아요.

```yaml
motion:
  state-change:
    duration: 100ms
    delay: 0ms
    timingFunction: ease-out
  surface-enter:
    duration: 220ms
    delay: 0ms
    timingFunction: cubic-bezier(0.2, 0, 0, 1)
  surface-exit:
    duration: 150ms
    delay: 0ms
    timingFunction: cubic-bezier(0.3, 0, 1, 1)
```

## Voice & Content Strategy

- **어조 (Tone of voice):** 모든 UI 문구는 친근하고 공손한 한국어 해요체(`~해요`, `~했어요`, `~할 수 있어요`)로 작성해요. 명령조(`~하라`)나 딱딱한 번역투는 피해요.
- **접근성 기호 병기:** 색상만으로 상태를 알리지 않아요. 캘린더 일정과 습관 카테고리에는 8가지 기호(`● ■ ▲ ◆ ♥ ✚ ★ ▼`)를 색상과 함께 표기하고, 상태 배지에는 텍스트를 함께 적어요.
- **버튼 라벨:** "확인", "제출" 대신 "습관 추가하기", "지금 동기화", "내 일정에 추가"처럼 행동의 결과가 드러나는 동사형으로 적어요.
- **숫자 및 날짜 형식:** 날짜는 `2026년 12월`, `12.02 (수)` 형식을 일관되게 사용하고, 모든 수치와 카운트는 `tabular-nums`를 적용해요.

## Components

Component implementations live as individual HTML sticker sheet files in
`components/`. Each file contains the canonical, styled HTML components with
`<!-- COMPONENT: name -->` comment markers. Read each file before use.

- **Badge** → `@components/badge.html` — `badge-numeric`, `badge-dot`
- **Button** → `@components/button.html` — `button-primary`, `button-icon`, `button-with-icon`
- **Card** → `@components/card.html` — `card-elevated`, `card-action`, `card-interactive`, `card-interactive-2`
- **Chip** → `@components/chip.html` — `chip-action`, `chip-input`, `chip-with-icon`
- **Input Field** → `@components/input-field.html` — `input-field-text`, `input-field-icon`
