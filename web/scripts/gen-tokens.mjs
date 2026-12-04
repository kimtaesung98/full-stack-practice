// design/tokens.json → src/styles/tokens.css
// 토큰은 tokens.json 한 곳에서만 고치고, 이 스크립트로 CSS 변수를 다시 만들어요.
// (npm run dev / build 때 자동 실행)
import { readFileSync, writeFileSync } from 'node:fs'
import { fileURLToPath } from 'node:url'

const src = fileURLToPath(new URL('../../design/tokens.json', import.meta.url))
const out = fileURLToPath(new URL('../src/styles/tokens.css', import.meta.url))
const t = JSON.parse(readFileSync(src, 'utf8'))

const isMeta = k => k.startsWith('$')
const kebab = s => String(s).replace(/[A-Z]/g, m => '-' + m.toLowerCase())
// "{space.md}" 같은 참조 → var(--space-md)
const ref = v => typeof v === 'string'
  ? v.replace(/\{([^}]+)\}/g, (_, p) => {
      const parts = p.split('.')
      if (parts[0] === 'font' && parts[1] === 'family') return `var(--font-${parts[2]})`
      return `var(--${parts.join('-')})`
    })
  : v

/** 중첩 객체를 { 'a-b-c': value } 로 펼쳐요. $value 가 있는 곳이 끝. */
function flat(obj, prefix, acc = {}) {
  for (const [k, v] of Object.entries(obj)) {
    if (isMeta(k) || k === 'order' || k === 'symbol') continue
    const name = prefix ? `${prefix}-${k}` : k
    if (v && typeof v === 'object' && '$value' in v) acc[name] = v.$value
    else if (v && typeof v === 'object') flat(v, name, acc)
  }
  return acc
}

const light = {}, dark = {}, common = {}

// 색: light / dark 모드
for (const [k, v] of Object.entries(t.color.light)) if (!isMeta(k)) light[`color-${k}`] = v.$value
for (const [k, v] of Object.entries(t.color.dark)) if (!isMeta(k)) dark[`color-${k}`] = v.$value
for (const [name, ev] of Object.entries(t.color.event)) {
  if (isMeta(name)) continue
  light[`color-event-${name}`] = ev.light.$value
  dark[`color-event-${name}`] = ev.dark.$value
}
light['color-scrim'] = t.color.scrim.light.$value
dark['color-scrim'] = t.color.scrim.dark.$value

// 글꼴
for (const [k, v] of Object.entries(t.font.family)) if (!isMeta(k)) common[`font-${k}`] = v.$value
for (const [k, v] of Object.entries(t.font.weight)) if (!isMeta(k)) common[`font-weight-${k}`] = v.$value

// 글자 스타일: 변수 + 클래스(.type-title-md 등)
const typeClasses = []
for (const [k, v] of Object.entries(t.typography)) {
  if (isMeta(k)) continue
  const s = v.$value
  common[`type-${k}-family`] = ref(s.fontFamily)
  common[`type-${k}-size`] = s.fontSize
  common[`type-${k}-line`] = s.lineHeight
  common[`type-${k}-tracking`] = s.letterSpacing
  common[`type-${k}-weight`] = s.fontWeight
  typeClasses.push(`.type-${k} {
  font-family: var(--type-${k}-family);
  font-size: var(--type-${k}-size);
  line-height: var(--type-${k}-line);
  letter-spacing: var(--type-${k}-tracking);
  font-weight: var(--type-${k}-weight);
}`)
}

Object.assign(common, flat(t.space, 'space'), flat(t.radius, 'radius'), flat(t.size, 'size'), flat(t.border, 'border'))
common['elevation-none'] = t.elevation.none.$value
common['elevation-overlay'] = t.elevation.overlay.$value
for (const [k, v] of Object.entries(t.motion)) {
  if (isMeta(k)) continue
  common[`motion-${k}-duration`] = v.$value.duration
  common[`motion-${k}-easing`] = v.$value.timingFunction
}

const block = o => Object.entries(o).map(([k, v]) => `  --${kebab(k)}: ${ref(v)};`).join('\n')
const motionZero = Object.keys(common).filter(k => k.endsWith('-duration')).map(k => `    --${k}: 0ms;`).join('\n')

const css = `/* 자동 생성 파일 — 직접 고치지 마세요.
 * 원본: design/tokens.json  ·  다시 만들기: npm run tokens
 */

:root {
${block(common)}
}

/* 라이트 (기본) */
:root {
  color-scheme: light;
${block(light)}
}

/* 다크: 사용자가 직접 고른 경우 */
:root[data-theme='dark'] {
  color-scheme: dark;
${block(dark)}
}

/* 다크: 고르지 않았으면 기기 설정을 따라가요 */
@media (prefers-color-scheme: dark) {
  :root:not([data-theme='light']) {
    color-scheme: dark;
${block(dark).replace(/^/gm, '  ')}
  }
}

/* 움직임 줄이기 설정이면 0ms */
@media (prefers-reduced-motion: reduce) {
  :root {
${motionZero}
  }
}

${typeClasses.join('\n\n')}
`
writeFileSync(out, css)
console.log(`tokens.css 생성: ${Object.keys(common).length + Object.keys(light).length}개 변수`)
