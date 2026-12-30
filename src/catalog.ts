import type { ProductId } from './i18n.ts'
import { SANS, SERIF, label } from './lettering.ts'

export type CatalogItem = {
  brand: string
  printBox: { x: number; y: number; width: number }
  ink?: string
  drawing: (labels: string[]) => string
}

const tag = (x: number, y: number, width: number, height: number, stringTo: string) => `
  <path d="M${x + width / 2} ${y + 6} L${stringTo}" stroke="#8a8f98" fill="none" />
  <rect x="${x}" y="${y}" width="${width}" height="${height}" rx="4" fill="#fffef9" stroke="#cfd2d6" />
  <circle cx="${x + width / 2}" cy="${y + 6}" r="2" fill="#8a8f98" />`

export const catalog: Record<ProductId, CatalogItem> = {
  air: {
    brand: 'Haute Vide',
    printBox: { x: 100, y: 124, width: 86 },
    drawing: ([name, weight]) => `
      <rect x="62" y="22" width="76" height="22" rx="4" fill="#a47c3b" />
      <rect x="44" y="44" width="112" height="176" rx="18" fill="#e4f0f3" stroke="#a9c3ca" stroke-width="1.5" />
      <rect x="52" y="54" width="7" height="150" rx="3.5" fill="#fff" />
      <rect x="54" y="92" width="92" height="96" fill="#fffef9" stroke="#d8cfb6" />
      ${label(name, 110, 11, 84, SERIF)}
      ${label(weight, 119, 5, 84, SANS)}`,
  },
  sock: {
    brand: 'Sinistra',
    printBox: { x: 147, y: 48, width: 70 },
    drawing: () => `
      <path d="M34 20 h52 v110 q0 16 16 24 l34 16 q22 12 14 34 q-6 16 -28 16 h-46 q-42 0 -42 -46 z" fill="#c8452f" />
      <path d="M34 20 h52 v22 h-52 z" fill="#f3e3d3" />
      <path d="M34 54 h52 M34 62 h52" stroke="#f3e3d3" stroke-width="3" />
      <path d="M34 150 q22 -4 34 14 q8 20 -6 54 q-28 -6 -28 -44 z" fill="#f3e3d3" />
      ${tag(108, 34, 78, 76, '86 32')}`,
  },
  candle: {
    brand: 'Cinder & Daughters',
    printBox: { x: 100, y: 109, width: 88 },
    ink: '#f7efdf',
    drawing: ([name]) => `
      <path d="M100 178 q-14 -40 4 -76 q14 -34 -4 -78" stroke="#b9bec6" stroke-width="3" fill="none" opacity=".7" />
      <rect x="46" y="66" width="108" height="152" rx="8" fill="#efe7da" fill-opacity=".75" stroke="#c9bda8" stroke-width="1.5" />
      <rect x="50" y="190" width="100" height="24" rx="4" fill="#f7efdf" />
      <path d="M100 190 v-12" stroke="#2b2b2b" stroke-width="2.5" />
      <rect x="54" y="84" width="92" height="82" fill="#26302b" />
      ${label(name, 103, 9, 84, SERIF, '#f7efdf')}`,
  },
  key: {
    brand: 'Loquet Frères',
    printBox: { x: 138, y: 104, width: 84 },
    drawing: () => `
      <circle cx="54" cy="56" r="27" fill="none" stroke="#b8892f" stroke-width="11" />
      <rect x="48" y="86" width="12" height="130" fill="#b8892f" />
      <path d="M60 172 h22 v10 h-10 v8 h10 v10 h-22 z" fill="#b8892f" />
      <rect x="44" y="84" width="20" height="8" fill="#8f6a20" />
      ${tag(92, 88, 92, 82, '66 74')}`,
  },
  rock: {
    brand: 'Boulder & Byte',
    printBox: { x: 100, y: 169, width: 104 },
    ink: '#dfe5ea',
    drawing: () => `
      <path d="M26 118 q2 -46 44 -62 q44 -18 82 12 q32 26 24 58 q-8 26 -60 28 q-88 4 -90 -36 z" fill="#7d858c" />
      <path d="M26 118 q2 -46 44 -62 q20 -8 40 -7 q-46 20 -44 62 q2 30 20 42 q-60 0 -60 -35 z" fill="#969ea5" />
      <circle cx="150" cy="104" r="3.5" fill="#5df08a" />
      <rect x="42" y="164" width="116" height="56" rx="3" fill="#15181b" />`,
  },
  umbrella: {
    brand: 'Parapluie Privé',
    printBox: { x: 146, y: 136, width: 78 },
    drawing: () => `
      <path d="M86 24 v170 q0 20 -17 20 q-15 0 -15 -16" stroke="#5a3a22" stroke-width="5" fill="none" stroke-linecap="round" />
      <path d="M8 104 q8 -72 78 -76 q70 4 78 76 q-13 -12 -26 0 q-13 -12 -26 0 q-13 -12 -26 0 q-13 -12 -26 0 q-13 -12 -26 0 q-13 -12 -26 0 z" fill="#27407a" />
      <path d="M60 104 q0 -52 26 -76 q26 24 26 76 q-13 -12 -26 0 q-13 -12 -26 0 z" fill="#3d5ca6" />
      ${tag(103, 120, 86, 84, '88 112')}`,
  },
  chair: {
    brand: 'Bureau of Sitting',
    printBox: { x: 100, y: 34, width: 88 },
    drawing: () => `
      <ellipse cx="102" cy="222" rx="46" ry="5" fill="#000" opacity=".12" />
      <rect x="48" y="22" width="104" height="82" rx="10" fill="#e2b04a" />
      <rect x="56" y="104" width="8" height="28" fill="#9a6b1d" /><rect x="136" y="104" width="8" height="28" fill="#9a6b1d" />
      <rect x="38" y="130" width="124" height="18" rx="7" fill="#e2b04a" />
      <rect x="95" y="148" width="11" height="74" fill="#9a6b1d" />`,
  },
  mug: {
    brand: 'Inward',
    printBox: { x: 100, y: 132, width: 96 },
    ink: '#f1fbf8',
    drawing: () => `
      <path d="M40 66 v118 q0 32 60 32 q60 0 60 -32 v-118 z" fill="#5f8f86" />
      <ellipse cx="100" cy="66" rx="60" ry="22" fill="#3b615b" />
      <ellipse cx="100" cy="66" rx="60" ry="22" fill="none" stroke="#86b3aa" stroke-width="4" />
      <path d="M118 80 q-30 6 -30 -12 q0 -16 30 -11" stroke="#86b3aa" stroke-width="7" fill="none" stroke-linecap="round" />`,
  },
  clock: {
    brand: 'Sometime',
    printBox: { x: 100, y: 108, width: 96 },
    drawing: () => `
      <circle cx="100" cy="120" r="86" fill="#1f2328" />
      <circle cx="100" cy="120" r="76" fill="#fbfbf8" />
      ${Array.from({ length: 12 }, (_, hour) => `<rect x="98" y="50" width="4" height="${hour % 3 ? 7 : 13}" fill="#1f2328" transform="rotate(${hour * 30} 100 120)" />`).join('')}`,
  },
  pencil: {
    brand: 'Strike & Omit',
    printBox: { x: 134, y: 98, width: 84 },
    drawing: () => `
      <rect x="36" y="14" width="22" height="24" rx="8" fill="#e88f97" /><rect x="36" y="202" width="22" height="24" rx="8" fill="#e88f97" />
      <rect x="35" y="34" width="24" height="16" fill="#b9bfc5" /><rect x="35" y="190" width="24" height="16" fill="#b9bfc5" />
      <rect x="36" y="50" width="22" height="140" fill="#f2b61f" /><rect x="43" y="50" width="8" height="140" fill="#ffd25e" />
      ${tag(88, 82, 92, 70, '58 60')}`,
  },
  perfume: {
    brand: 'Maison Addendum',
    printBox: { x: 100, y: 146, width: 92 },
    drawing: ([name]) => `
      <rect x="80" y="20" width="40" height="40" rx="3" fill="#23202b" /><rect x="88" y="60" width="24" height="12" fill="#c9a24a" />
      <rect x="38" y="72" width="124" height="146" rx="12" fill="#d9b8c4" stroke="#b98c9d" stroke-width="1.5" />
      <rect x="48" y="104" width="104" height="90" fill="#fffef9" />
      ${label(name, 126, 13, 92, `italic ${SERIF}`)}
      <path d="M60 134 h80" stroke="#b98c9d" />`,
  },
  poster: {
    brand: 'Uplift Dept.',
    printBox: { x: 100, y: 176, width: 110 },
    drawing: (lines) => `
      <rect x="28" y="16" width="144" height="206" fill="#1d1d1f" /><rect x="35" y="23" width="130" height="192" fill="#f5f3ec" />
      ${lines.map((line, index) => label(line, [82, 116, 138, 153, 164][index], [46, 26, 16, 10, 6][index], 118, `700 ${SANS}`)).join('')}`,
  },
  glasses: {
    brand: 'Fine & Print Optical',
    printBox: { x: 53, y: 97, width: 62 },
    drawing: () => `
      <path d="M92 116 q8 -10 16 0" stroke="#26221f" stroke-width="6" fill="none" />
      <path d="M12 108 l-6 -10 M188 108 l6 -10" stroke="#26221f" stroke-width="6" stroke-linecap="round" />
      <circle cx="53" cy="120" r="40" fill="#eef6fa" stroke="#26221f" stroke-width="6" />
      <circle cx="147" cy="120" r="40" fill="#eef6fa" stroke="#26221f" stroke-width="6" />
      <path d="M124 104 q8 -12 22 -14" stroke="#fff" stroke-width="4" fill="none" stroke-linecap="round" />`,
  },
}
