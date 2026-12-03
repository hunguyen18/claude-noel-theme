import { atom, read, update } from 'claude-code'
import type { Register, ThemeSetArgs } from 'claude-code'

import { makeColors } from './make-colors.js'

/* ---------- Màu: xanh đen + đỏ, chữ ngà dịu mắt ---------- */

const { theme, problems } = makeColors({
  label: 'Đêm Noel',
  only: 'dark',
  roles: {
    accent: '#c8473f', // đỏ Noel
    danger: '#e0705f',
    success: '#5fa577', // xanh lá thông
    warning: '#d6a85a', // vàng đèn
    pro: '#9b8fd0',
  },
  dark: {
    gray: {
      anchors: {
        'surface-0': '#0d1322',
        'surface-1': '#121a2c',
        'surface-2': '#172033',
        'surface-3': '#1b2539',
        'text-primary': '#ece4d6',
        'text-secondary': '#c9c0b0',
        'text-muted': '#a39b8c',
      },
    },
  },
})

const SCENE = 'noel-night'

const LOOK: ThemeSetArgs = {
  colors: theme,
  // Kính trong suốt, không làm mờ: nhìn thấy trọn cảnh nền sau khung chat.
  // Chữ vẫn dễ đọc nhờ mỗi tin nhắn / dòng công cụ có nền đặc riêng.
  backdrop: { scene: SCENE, glass: { blur: 0, tint: '#0d1322', opacity: 0 } },
  style: {
    UserMessage: {
      backgroundColor: '#3a1c24',
      borderColor: '#7a2e33',
      borderWidth: 1,
      radius: 14,
    },
    AssistantMessage: {
      backgroundColor: '#121a2cf0',
      radius: 12,
      padding: 12,
    },
    ToolUse: {
      color: '#c9c0b0',
      backgroundColor: '#121a2ce6',
      radius: 8,
      paddingX: 8,
    },
  },
}

/* ---------- Cảnh nền SVG ---------- */

// Số ngẫu nhiên cố định để cảnh luôn giống nhau giữa các lần vẽ.
function seeded(seed: number): () => number {
  let s = seed
  return () => {
    s = (s * 16807) % 2147483647
    return (s - 1) / 2147483646
  }
}

const W = 1600
const H = 900

function stars(): string {
  const r = seeded(7)
  let out = ''
  for (let i = 0; i < 90; i++) {
    const x = Math.round(r() * W)
    const y = Math.round(r() * H * 0.62)
    const size = (0.6 + r() * 1.3).toFixed(1)
    const cls = `tw${i % 4}`
    const delay = (r() * 5).toFixed(1)
    out += `<circle class="${cls}" style="animation-delay:-${delay}s" cx="${x}" cy="${y}" r="${size}" fill="#f4ead2"/>`
  }
  return out
}

function snow(): string {
  const r = seeded(31)
  let out = ''
  for (let i = 0; i < 70; i++) {
    const x = Math.round(r() * W)
    const y = Math.round(r() * H)
    const size = (1 + r() * 2.2).toFixed(1)
    const cls = `sn${i % 3}`
    const delay = (r() * 20).toFixed(1)
    const op = (0.35 + r() * 0.45).toFixed(2)
    out += `<circle class="${cls}" style="animation-delay:-${delay}s" cx="${x}" cy="${y - H}" r="${size}" fill="#ffffff" opacity="${op}"/>`
  }
  return out
}

// Một cây thông 3 tầng, có tuyết đọng mép tầng; `lights` thêm vài bóng đèn.
function pine(cx: number, by: number, h: number, fill: string, snowOp: number, lights = false): string {
  const w = h * 0.62
  const tiers: [number, number, number][] = [
    [by - h, by - h * 0.5, w * 0.55],
    [by - h * 0.74, by - h * 0.26, w * 0.8],
    [by - h * 0.5, by - h * 0.06, w],
  ]
  let out = `<rect x="${(cx - h * 0.04).toFixed(1)}" y="${(by - h * 0.08).toFixed(1)}" width="${(h * 0.08).toFixed(1)}" height="${(h * 0.08).toFixed(1)}" fill="#3a271c"/>`
  for (const [top, bottom, width] of tiers) {
    const l = (cx - width / 2).toFixed(1)
    const r = (cx + width / 2).toFixed(1)
    out += `<path d="M${cx} ${top.toFixed(1)} L${r} ${bottom.toFixed(1)} L${l} ${bottom.toFixed(1)} Z" fill="${fill}"/>`
    out += `<path d="M${l} ${bottom.toFixed(1)} Q${cx} ${(bottom - h * 0.07).toFixed(1)} ${r} ${bottom.toFixed(1)}" stroke="#e8eef8" stroke-width="${(h * 0.03).toFixed(1)}" stroke-linecap="round" fill="none" opacity="${snowOp}"/>`
  }
  out += `<path d="M${cx} ${(by - h).toFixed(1)} L${(cx + w * 0.1).toFixed(1)} ${(by - h * 0.88).toFixed(1)} L${(cx - w * 0.1).toFixed(1)} ${(by - h * 0.88).toFixed(1)} Z" fill="#eef2f8" opacity="${snowOp}"/>`
  if (lights) {
    const pts: [number, number, string][] = [
      [-0.12, 0.62, '#e0574c'], [0.14, 0.58, '#f2c45a'], [-0.24, 0.38, '#7fc3e8'],
      [0.05, 0.34, '#e0574c'], [0.26, 0.36, '#f2c45a'], [-0.3, 0.14, '#f2c45a'],
      [-0.05, 0.12, '#7fc3e8'], [0.22, 0.13, '#e0574c'],
    ]
    pts.forEach(([dx, dy, c], i) => {
      out += `<circle class="bulb b${i % 3}" cx="${(cx + dx * w).toFixed(1)}" cy="${(by - dy * h).toFixed(1)}" r="${(h * 0.025).toFixed(1)}" fill="${c}"/>`
    })
    out += `<path class="topstar2" d="M${cx} ${(by - h - h * 0.07).toFixed(1)} l${(h * 0.025).toFixed(1)} ${(h * 0.05).toFixed(1)} l${(h * 0.05).toFixed(1)} 0 l-${(h * 0.04).toFixed(1)} ${(h * 0.03).toFixed(1)} l${(h * 0.015).toFixed(1)} ${(h * 0.05).toFixed(1)} l-${(h * 0.05).toFixed(1)} -${(h * 0.03).toFixed(1)} l-${(h * 0.05).toFixed(1)} ${(h * 0.03).toFixed(1)} l${(h * 0.015).toFixed(1)} -${(h * 0.05).toFixed(1)} l-${(h * 0.04).toFixed(1)} -${(h * 0.03).toFixed(1)} l${(h * 0.05).toFixed(1)} 0 Z" fill="#f2c45a"/>`
  }
  return out
}

// Rừng thông phủ tuyết ở xa, chạy ngang chân trời.
function forest(): string {
  const r = seeded(53)
  let out = `<path d="M0 790 Q200 740 420 770 T860 760 T1260 750 T1600 765 L1600 900 L0 900 Z" fill="#141f36"/>`
  // Gộp mọi cây cùng màu vào một path, tuyết vào một path: cảnh nhẹ hơn nhiều.
  const body: Record<string, string> = { '#12281f': '', '#173226': '' }
  let snowTips = ''
  for (let x = -20; x < W + 40; x += 38 + Math.round(r() * 30)) {
    const h = 55 + Math.round(r() * 75)
    const by = 800 + Math.round(r() * 22)
    const fill = r() > 0.5 ? '#12281f' : '#173226'
    const w = Math.round(h * 0.62)
    const t = by - h
    body[fill] += `M${x} ${t}l${Math.round(w * 0.3)} ${Math.round(h * 0.45)}h-${Math.round(w * 0.12)}l${Math.round(w * 0.32)} ${Math.round(h * 0.5)}h-${Math.round(w)}l${Math.round(w * 0.32)} -${Math.round(h * 0.5)}h-${Math.round(w * 0.12)}Z`
    snowTips += `M${x} ${t}l${Math.round(w * 0.08)} ${Math.round(h * 0.12)}h-${Math.round(w * 0.16)}Z`
  }
  for (const [fill, d] of Object.entries(body)) {
    out += `<path d="${d}" fill="${fill}"/>`
  }
  out += `<path d="${snowTips}" fill="#eef2f8" opacity="0.45"/>`
  return out
}

// Căn nhà gỗ nhỏ trên đồi: cửa sổ sáng ấm, vòng hoa trên cửa, khói ống khói.
const CABIN = `
<g transform="translate(560 742)">
  <circle cx="40" cy="38" r="60" fill="#f2c45a" opacity="0.10"/>
  <rect x="58" y="-14" width="12" height="26" fill="#3a271c"/>
  <circle class="smoke s0" cx="64" cy="-22" r="7" fill="#c9d2e0"/>
  <circle class="smoke s1" cx="64" cy="-22" r="9" fill="#c9d2e0"/>
  <circle class="smoke s2" cx="64" cy="-22" r="11" fill="#c9d2e0"/>
  <rect x="0" y="20" width="90" height="52" fill="#5a3a28"/>
  <path d="M0 32 H90 M0 44 H90 M0 56 H90" stroke="#4a2f20" stroke-width="2"/>
  <path d="M-10 24 L45 -10 L100 24 Z" fill="#3b2a24"/>
  <path d="M-12 25 Q20 14 45 -10 Q70 14 102 25 Q90 18 45 -2 Q0 18 -12 25 Z" fill="#eef2f8"/>
  <rect class="win" x="12" y="32" width="22" height="18" fill="#f2c45a"/>
  <path d="M23 32 V50 M12 41 H34" stroke="#5a3a28" stroke-width="2"/>
  <rect x="54" y="38" width="20" height="34" fill="#3a271c"/>
  <circle cx="64" cy="48" r="6" fill="none" stroke="#2f6a3e" stroke-width="3"/>
  <circle cx="64" cy="54" r="1.8" fill="#c8473f"/>
  <path d="M-30 70 V58 M-18 70 V58 M-6 70 V58 M-34 62 H-2" stroke="#6a4a34" stroke-width="3"/>
  <path d="M-36 58 H0" stroke="#eef2f8" stroke-width="3" opacity="0.7"/>
</g>`

// Dây đèn màu giăng ngang phía trên vùng chat, có ngôi sao nhỏ treo ở các khớp.
function garland(): string {
  const colors = ['#e0574c', '#f2c45a', '#5fa577', '#7fc3e8']
  let out = ''
  let k = 0
  for (let i = 0; i < 5; i++) {
    const x0 = i * 260
    const x2 = x0 + 260
    out += `<path d="M${x0} 8 Q${x0 + 130} 92 ${x2} 8" stroke="#2a3a2e" stroke-width="2.5" fill="none"/>`
    for (let t = 0.12; t < 0.95; t += 0.152) {
      const x = (1 - t) * (1 - t) * x0 + 2 * (1 - t) * t * (x0 + 130) + t * t * x2
      const y = (1 - t) * (1 - t) * 8 + 2 * (1 - t) * t * 92 + t * t * 8
      const c = colors[k % colors.length] ?? '#f2c45a'
      out += `<rect x="${(x - 2.5).toFixed(1)}" y="${(y - 1).toFixed(1)}" width="5" height="5" fill="#3a3a3a"/>`
      out += `<ellipse class="bulb b${k % 3}" cx="${x.toFixed(1)}" cy="${(y + 10).toFixed(1)}" rx="5" ry="8" fill="${c}"/>`
      k++
    }
  }
  for (let i = 1; i < 5; i++) {
    const x = i * 260
    out += `<path d="M${x} 8 V34" stroke="#d6a85a" stroke-width="1" opacity="0.7"/>`
    out += `<path class="topstar2" d="M${x} 32 l4 9 l10 1 l-8 6 l3 10 l-9 -6 l-9 6 l3 -10 l-8 -6 l10 -1 Z" fill="#f2c45a"/>`
  }
  return `<svg x="16%" y="4.5%" width="65%" height="11%" viewBox="0 0 1300 120" preserveAspectRatio="xMidYMin meet">${out}</svg>`
}

// Cây thông lớn có đèn trang trí, ngôi sao trên đỉnh, thêm một cây nhỏ và quà bên cạnh.
const TREE = `
<svg x="15.5%" y="50%" width="17%" height="49%" viewBox="0 0 620 520" preserveAspectRatio="xMidYMax meet">
  <ellipse cx="420" cy="502" rx="170" ry="16" fill="#dfe6f2" opacity="0.85"/>
  ${pine(500, 492, 230, '#1d4632', 0.75, true)}
  <rect x="380" y="458" width="40" height="34" rx="3" fill="#2f6a3e"/>
  <rect x="396" y="458" width="8" height="34" fill="#e0574c"/>
  <path d="M392 458 Q400 446 400 458 Q400 446 408 458" stroke="#e0574c" stroke-width="3" fill="none"/>
  <rect x="424" y="470" width="30" height="22" rx="3" fill="#f2c45a"/>
  <rect x="436" y="470" width="6" height="22" fill="#a8323a"/>
  <ellipse cx="190" cy="500" rx="170" ry="22" fill="#dfe6f2" opacity="0.9"/>
  <rect x="176" y="430" width="28" height="60" rx="4" fill="#4a3022"/>
  <path d="M190 120 L300 270 L250 270 L330 370 L270 370 L350 450 L30 450 L110 370 L50 370 L130 270 L80 270 Z" fill="#1f4a36"/>
  <path d="M190 120 L300 270 L250 270 L330 370 L270 370 L350 450 L190 450 Z" fill="#1a3f2e"/>
  <path d="M95 300 Q190 335 285 290" stroke="#d6a85a" stroke-width="2" fill="none" opacity="0.7"/>
  <path d="M75 395 Q190 440 310 385" stroke="#d6a85a" stroke-width="2" fill="none" opacity="0.7"/>
  <circle class="bulb b0" cx="140" cy="305" r="6" fill="#e0574c"/>
  <circle class="bulb b1" cx="200" cy="318" r="6" fill="#f2c45a"/>
  <circle class="bulb b2" cx="255" cy="300" r="6" fill="#e0574c"/>
  <circle class="bulb b1" cx="110" cy="400" r="6" fill="#f2c45a"/>
  <circle class="bulb b0" cx="170" cy="418" r="6" fill="#7fc3e8"/>
  <circle class="bulb b2" cx="235" cy="420" r="6" fill="#e0574c"/>
  <circle class="bulb b0" cx="290" cy="398" r="6" fill="#f2c45a"/>
  <circle class="bulb b2" cx="190" cy="220" r="5" fill="#7fc3e8"/>
  <circle class="bulb b1" cx="160" cy="250" r="5" fill="#e0574c"/>
  <circle class="bulb b0" cx="225" cy="248" r="5" fill="#f2c45a"/>
  <path d="M120 270 L260 270" stroke="#e8eef8" stroke-width="5" stroke-linecap="round" opacity="0.55"/>
  <path d="M100 370 L285 370" stroke="#e8eef8" stroke-width="5" stroke-linecap="round" opacity="0.55"/>
  <g class="topstar">
    <path d="M190 88 L198 108 L220 110 L203 124 L209 146 L190 134 L171 146 L177 124 L160 110 L182 108 Z" fill="#f2c45a"/>
  </g>
  <rect x="250" y="440" width="44" height="36" rx="3" fill="#a8323a"/>
  <rect x="268" y="440" width="8" height="36" fill="#f2c45a"/>
  <rect x="300" y="452" width="34" height="26" rx="3" fill="#2f6a8a"/>
  <rect x="314" y="452" width="6" height="26" fill="#ece4d6"/>
</svg>`

// Người tuyết đội mũ, quàng khăn đỏ.
const SNOWMAN = `
<svg x="64.5%" y="54%" width="17%" height="45%" viewBox="-260 0 600 460" preserveAspectRatio="xMidYMax meet">
  <ellipse cx="30" cy="447" rx="300" ry="16" fill="#dfe6f2" opacity="0.85"/>
  ${pine(-170, 440, 210, '#1a3f2e', 0.75, true)}
  ${pine(-60, 440, 120, '#173a2a', 0.7)}
  <g transform="translate(-10 330)">
    <path d="M10 110 V30 Q10 6 30 6 Q50 6 50 26" stroke="#f4f1ea" stroke-width="9" fill="none" stroke-linecap="round"/>
    <path d="M10 104 V92 M10 78 V66 M10 52 V40 M16 18 L22 10 M40 8 L48 18" stroke="#c8473f" stroke-width="9" stroke-linecap="butt"/>
  </g>
  <g transform="translate(250 360)">
    <path d="M20 0 V-14 M8 -14 H32" stroke="#2b2f38" stroke-width="3"/>
    <path d="M4 0 H36 L32 62 H8 Z" fill="#2b2f38"/>
    <rect x="10" y="8" width="20" height="44" fill="#f2c45a" class="win"/>
    <circle cx="20" cy="30" r="30" fill="#f2c45a" opacity="0.12"/>
    <path d="M-2 0 H42" stroke="#eef2f8" stroke-width="5" opacity="0.8" stroke-linecap="round"/>
  </g>
  <rect x="-120" y="414" width="36" height="28" rx="3" fill="#a8323a"/>
  <rect x="-105" y="414" width="6" height="28" fill="#f2c45a"/>
  <circle cx="170" cy="370" r="72" fill="#e9eef6"/>
  <circle cx="170" cy="262" r="54" fill="#eef2f8"/>
  <circle cx="170" cy="178" r="40" fill="#f2f5fa"/>
  <path d="M135 175 Q130 205 160 212" fill="none" stroke="#cdd6e4" stroke-width="3" opacity="0.6"/>
  <rect x="138" y="118" width="64" height="12" rx="3" fill="#1b2230"/>
  <rect x="148" y="78" width="44" height="44" rx="4" fill="#1b2230"/>
  <rect x="148" y="108" width="44" height="8" fill="#a8323a"/>
  <circle cx="156" cy="172" r="4" fill="#1b2230"/>
  <circle cx="184" cy="172" r="4" fill="#1b2230"/>
  <path d="M170 182 L200 190 L170 190 Z" fill="#e08a3c"/>
  <path d="M154 198 Q170 208 186 198" fill="none" stroke="#1b2230" stroke-width="3" stroke-linecap="round"/>
  <path d="M128 212 Q170 232 212 212 L214 226 Q170 246 126 226 Z" fill="#a8323a"/>
  <path d="M190 228 L200 280 L184 282 L178 232 Z" fill="#8f2930"/>
  <circle cx="170" cy="250" r="5" fill="#1b2230"/>
  <circle cx="170" cy="275" r="5" fill="#1b2230"/>
  <circle cx="170" cy="345" r="6" fill="#1b2230"/>
  <path d="M118 250 L60 210 M80 224 L66 200" stroke="#4a3022" stroke-width="5" stroke-linecap="round"/>
  <path d="M222 250 L282 220 M262 230 L284 238" stroke="#4a3022" stroke-width="5" stroke-linecap="round"/>
</svg>`

// Ông già Noel cưỡi xe kéo với hai tuần lộc.
const SLEIGH = `
<g class="sleigh">
  <g class="bob">
    <path d="M-20 34 L-340 34" stroke="#f2c45a" stroke-width="1.5" opacity="0.6"/>
    <g fill="#7a5236">
      <ellipse cx="-300" cy="30" rx="26" ry="11"/>
      <path d="M-276 26 L-262 14 L-258 20 L-270 30 Z"/>
      <path d="M-316 38 L-322 54 M-292 38 L-288 54 M-308 38 L-300 54 M-284 38 L-278 52" stroke="#7a5236" stroke-width="3"/>
      <path d="M-262 14 L-256 2 M-260 6 L-252 4 M-264 12 L-270 2" stroke="#c9a77a" stroke-width="2" fill="none"/>
      <circle cx="-256" cy="18" r="2.5" fill="#e0574c"/>
      <ellipse cx="-190" cy="30" rx="26" ry="11"/>
      <path d="M-166 26 L-152 14 L-148 20 L-160 30 Z"/>
      <path d="M-206 38 L-212 54 M-182 38 L-178 54 M-198 38 L-190 54 M-174 38 L-168 52" stroke="#7a5236" stroke-width="3"/>
      <path d="M-152 14 L-146 2 M-150 6 L-142 4 M-154 12 L-160 2" stroke="#c9a77a" stroke-width="2" fill="none"/>
    </g>
    <path d="M-160 30 L-60 36 M-270 30 L-216 30" stroke="#d6a85a" stroke-width="1.5"/>
    <path d="M-70 20 L0 20 Q10 20 8 34 L4 44 L-66 44 Q-76 44 -76 34 Z" fill="#a8323a"/>
    <path d="M-80 52 L10 52 Q18 52 18 46" stroke="#d6a85a" stroke-width="3" fill="none"/>
    <circle cx="-36" cy="10" r="12" fill="#c8473f"/>
    <circle cx="-30" cy="2" r="7" fill="#f2d2b6"/>
    <path d="M-36 6 Q-30 18 -22 6" fill="#f4f1ea"/>
    <path d="M-38 -2 L-28 -14 L-22 -2 Z" fill="#c8473f"/>
    <circle cx="-28" cy="-14" r="3" fill="#f4f1ea"/>
    <path d="M-14 14 L-2 0 L6 14 Z" fill="#4a7a3a"/>
  </g>
</g>`

const STYLE = `
.tw0{animation:tw 4.2s ease-in-out infinite}
.tw1{animation:tw 5.6s ease-in-out infinite}
.tw2{animation:tw 3.6s ease-in-out infinite}
.tw3{animation:tw 6.4s ease-in-out infinite}
@keyframes tw{0%,100%{opacity:.85}50%{opacity:.25}}
.shoot{opacity:0;animation:shoot 17s linear infinite;animation-delay:6s}
@keyframes shoot{0%{opacity:0;transform:translate(0,0)}1%{opacity:.9}6%{opacity:0;transform:translate(-520px,200px)}100%{opacity:0;transform:translate(-520px,200px)}}
.shoot2{opacity:0;animation:shoot 23s linear infinite;animation-delay:15s}
.sn0{animation:fall 22s linear infinite}
.sn1{animation:fall 30s linear infinite}
.sn2{animation:fall 38s linear infinite}
@keyframes fall{0%{transform:translate(0,0)}50%{transform:translate(30px,${H}px)}100%{transform:translate(0,${H * 2}px)}}
.bulb{animation:glow 4s ease-in-out infinite}
.b1{animation-delay:-1.3s}
.b2{animation-delay:-2.6s}
@keyframes glow{0%,100%{opacity:1}50%{opacity:.55}}
.topstar{transform-origin:190px 118px;animation:pulse 5s ease-in-out infinite}
@keyframes pulse{0%,100%{opacity:1}50%{opacity:.75}}
.sleigh{opacity:0;transform:translate(560px,120px);animation:fly 9s linear 1 forwards}
@keyframes fly{0%{opacity:0;transform:translate(560px,125px)}10%{opacity:.95}85%{opacity:.9}100%{opacity:0;transform:translate(1460px,70px)}}
.topstar2{animation:pulse 5s ease-in-out infinite}
.win{animation:win 7s ease-in-out infinite}
@keyframes win{0%,100%{opacity:1}50%{opacity:.8}}
.smoke{opacity:0;animation:smoke 9s ease-out infinite}
.s1{animation-delay:-3s}
.s2{animation-delay:-6s}
@keyframes smoke{0%{opacity:0;transform:translate(0,0)}15%{opacity:.35}100%{opacity:0;transform:translate(26px,-90px)}}
.greet{animation:greet 6s ease-in-out infinite}
@keyframes greet{0%,100%{opacity:.95}50%{opacity:.78}}
.bob{animation:bob 1.6s ease-in-out infinite}
@keyframes bob{0%,100%{transform:translate(0,0)}50%{transform:translate(0,-6px)}}
`

function scene(santa: number): string {
  const sleigh = santa > 0 ? `<g data-run="${santa}">${SLEIGH}</g>` : ''
  // Gốc không có viewBox: các lớp con đặt theo % khung, nên cây thông và người
  // tuyết luôn nằm gọn ở hai góc dưới dù cửa sổ rộng hay hẹp.
  return `<svg xmlns="http://www.w3.org/2000/svg" width="100%" height="100%">
<style>${STYLE}</style>
<defs>
  <linearGradient id="sky" x1="0" y1="0" x2="0" y2="1">
    <stop offset="0" stop-color="#070b16"/>
    <stop offset="0.6" stop-color="#0d1630"/>
    <stop offset="1" stop-color="#1a1f3a"/>
  </linearGradient>
  <radialGradient id="moon" cx="0.5" cy="0.5" r="0.5">
    <stop offset="0" stop-color="#f6ecd2" stop-opacity="0.35"/>
    <stop offset="1" stop-color="#f6ecd2" stop-opacity="0"/>
  </radialGradient>
  <filter id="glow" x="-20%" y="-50%" width="140%" height="200%"><feGaussianBlur stdDeviation="14"/></filter>
  <linearGradient id="tail" x1="0" y1="0" x2="1" y2="0">
    <stop offset="0" stop-color="#ffffff" stop-opacity="0.95"/>
    <stop offset="1" stop-color="#ffffff" stop-opacity="0"/>
  </linearGradient>
</defs>
<rect width="100%" height="100%" fill="#0d1630"/>
<svg width="100%" height="100%" viewBox="0 0 ${W} ${H}" preserveAspectRatio="xMidYMid slice">
<rect width="${W}" height="${H}" fill="url(#sky)"/>
<circle cx="1120" cy="130" r="140" fill="url(#moon)"/>
<circle cx="1120" cy="130" r="42" fill="#efe4c8" opacity="0.85"/>
<circle cx="1134" cy="120" r="38" fill="#0d1630" opacity="0.35"/>
${stars()}
<g class="shoot"><line x1="1200" y1="80" x2="1330" y2="30" stroke="url(#tail)" stroke-width="2" stroke-linecap="round"/></g>
<g class="shoot2"><line x1="700" y1="60" x2="820" y2="15" stroke="url(#tail)" stroke-width="1.6" stroke-linecap="round"/></g>
${forest()}
<path d="M0 820 Q300 770 620 810 T1180 800 T1600 790 L1600 900 L0 900 Z" fill="#1c2640"/>
${CABIN}
<path d="M0 860 Q400 830 800 858 T1600 850 L1600 900 L0 900 Z" fill="#d7dfec" opacity="0.18"/>
</svg>
<svg x="22.5%" y="36%" width="52%" height="24%" viewBox="0 0 1000 260" preserveAspectRatio="xMidYMid meet">
  <g class="greet" text-anchor="middle">
    <text x="500" y="140" fill="#c8473f" opacity="0.35" font-size="104" font-family="'Segoe Script','Snell Roundhand','Brush Script MT','Lucida Handwriting',cursive" filter="url(#glow)">Merry Christmas</text>
    <text x="500" y="140" fill="#f2d48a" font-size="104" font-family="'Segoe Script','Snell Roundhand','Brush Script MT','Lucida Handwriting',cursive">Merry Christmas</text>
    <text x="500" y="215" fill="#ece4d6" opacity="0.8" font-size="34" letter-spacing="6" font-family="Georgia,'Times New Roman',serif">&amp; A HAPPY NEW YEAR</text>
  </g>
</svg>
${garland()}
<svg x="0" y="12%" width="100%" height="22%" viewBox="0 0 ${W} 200" preserveAspectRatio="xMidYMid slice">${sleigh}</svg>
${TREE}
${SNOWMAN}
<svg width="100%" height="100%" viewBox="0 0 ${W} ${H}" preserveAspectRatio="xMidYMid slice">${snow()}</svg>
</svg>`
}

/* ---------- Trạng thái: lượt bay của ông già Noel ---------- */

const santa = atom({ plugin: 'noel', key: 'santa' } as const, 0)

export const register: Register = on => {
  on('session.start', async ($, e, next) => {
    const unpainted = problems.find(line => line.startsWith("Desktop won't paint"))
    if (unpainted !== undefined) {
      $.ui.toast(unpainted)
    }

    try {
      const set = await $.theme.set(LOOK)
      if (!set.isDrawn) {
        $.ui.log(set.reason)
      }
    } catch (error) {
      $.ui.log(String(error))
      const { style: _style, ...plain } = LOOK
      await $.theme.set(plain)
    }

    return next(e)
  })

  // Trả lời xong (vòng chính, không bị ngắt) → ông già Noel bay ngang rồi tan.
  on('turn.complete', async ($, e, next) => {
    const result = await next(e)
    if (e.agentId === undefined && !e.isAborted) {
      let run = 0
      await update($, santa, n => {
        run = n + 1
        return run
      })
      $.clock.after(10_000, () => {
        void update($, santa, n => (n === run ? 0 : n))
      })
    }
    return result
  })

  on('ui.render', { component: 'Backdrop' }, async ($, e, next) => {
    if (e.surface !== 'desktop' && e.surface !== 'mobile') {
      return next(e)
    }
    const { Svg } = $.ui.resolve(e)
    const run = await read($, santa)

    return (
      <Svg
        source={scene(run)}
        alt="Đêm Giáng sinh: trời sao, tuyết rơi, cây thông và người tuyết"
        isInteractive
      />
    )
  })
}
