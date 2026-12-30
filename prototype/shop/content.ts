export type Product = {
  name: string
  brand: string
  price: string
  tagline: string
  finePrint: string[]
  badge: string
  delivery: string
  provenance: string
  printBox: { x: number; y: number; width: number }
  drawing: string
}

const tag = (x: number, y: number, width: number, height: number, stringTo: string) => `
  <path d="M${x + width / 2} ${y + 6} L${stringTo}" stroke="#8a8f98" fill="none" />
  <rect x="${x}" y="${y}" width="${width}" height="${height}" rx="4" fill="#fffef9" stroke="#cfd2d6" />
  <circle cx="${x + width / 2}" cy="${y + 6}" r="2" fill="#8a8f98" />`

export const products: Product[] = [
  {
    name: 'Artisanal Air',
    brand: 'Haute Vide',
    price: '$48',
    tagline: 'Single-origin. Net weight 0 g.',
    finePrint: [
      'Ingredients: air (may contain traces of other air).',
      'Do not open. Opening voids the contents.',
      'Best before: exhaling.',
      'Refill by leaving the lid off. Refills are not authorized.',
    ],
    badge: 'Bestseller in Empty Jars',
    delivery: 'Ships in a larger jar',
    provenance: 'A hillside, on a Tuesday',
    printBox: { x: 100, y: 128, width: 84 },
    drawing: `
      <rect x="62" y="22" width="76" height="22" rx="4" fill="#a47c3b" />
      <rect x="44" y="44" width="112" height="176" rx="18" fill="#e4f0f3" stroke="#a9c3ca" stroke-width="1.5" />
      <rect x="52" y="54" width="7" height="150" rx="3.5" fill="#fff" />
      <rect x="54" y="92" width="92" height="96" fill="#fffef9" stroke="#d8cfb6" />
      <text x="100" y="110" font-size="11" text-anchor="middle" font-family="Georgia, serif">Artisanal Air</text>
      <text x="100" y="119" font-size="5" text-anchor="middle">NET WT. 0 g</text>`,
  },
  {
    name: 'The Left Sock',
    brand: 'Sinistra',
    price: '$39',
    tagline: 'Right sock sold separately, by a company we no longer speak to.',
    finePrint: [
      '100% cotton. 0% closure.',
      'Wash with its partner, if you know where it is.',
      'Worn on the right foot, it becomes The Wrong Sock.',
      'The other sock is fine. It asked about you.',
    ],
    badge: 'Only 1 left',
    delivery: 'Arrives alone',
    provenance: 'Separated in the wash',
    printBox: { x: 147, y: 48, width: 70 },
    drawing: `
      <path d="M34 20 h52 v110 q0 16 16 24 l34 16 q22 12 14 34 q-6 16 -28 16 h-46 q-42 0 -42 -46 z" fill="#c8452f" />
      <path d="M34 20 h52 v22 h-52 z" fill="#f3e3d3" />
      <path d="M34 54 h52 M34 62 h52" stroke="#f3e3d3" stroke-width="3" />
      <path d="M34 150 q22 -4 34 14 q8 20 -6 54 q-28 -6 -28 -44 z" fill="#f3e3d3" />
      ${tag(108, 34, 78, 76, '86 32')}`,
  },
  {
    name: 'Pre-Burned Candle',
    brand: 'Cinder & Daughters',
    price: '$64',
    tagline: 'We enjoyed it so you don’t have to.',
    finePrint: [
      'Scent: yesterday.',
      'Burn time: 40 hours, 39 of them ours.',
      'It was lovely. You would have liked it.',
      'Keep away from fire. It has been through enough.',
    ],
    badge: 'Previously enjoyed',
    delivery: 'Arrives slightly warm',
    provenance: 'Our dinner table',
    printBox: { x: 100, y: 109, width: 88 },
    drawing: `
      <path d="M100 178 q-14 -40 4 -76 q14 -34 -4 -78" stroke="#b9bec6" stroke-width="3" fill="none" opacity=".7" />
      <rect x="46" y="66" width="108" height="152" rx="8" fill="#efe7da" fill-opacity=".75" stroke="#c9bda8" stroke-width="1.5" />
      <rect x="50" y="190" width="100" height="24" rx="4" fill="#f7efdf" />
      <path d="M100 190 v-12" stroke="#2b2b2b" stroke-width="2.5" />
      <rect x="54" y="84" width="92" height="82" fill="#26302b" />
      <text x="100" y="103" font-size="9" text-anchor="middle" fill="#f7efdf" font-family="Georgia, serif">PRE-BURNED</text>
      <style>.candle-print { fill: #f7efdf; }</style>`,
  },
  {
    name: 'Key No. 7',
    brand: 'Loquet Frères',
    price: '$120',
    tagline: 'Opens nothing. Beautifully.',
    finePrint: [
      'Opens: nothing. Tested on 214 doors.',
      'If it opens something, close it and call us.',
      'Keys 1 to 6 were stolen, by someone with a key.',
      'We can make a copy. It will also open nothing.',
    ],
    badge: '0 compatible doors',
    delivery: 'Left with a neighbor, outside',
    provenance: 'A drawer, like all keys',
    printBox: { x: 138, y: 104, width: 84 },
    drawing: `
      <circle cx="54" cy="56" r="27" fill="none" stroke="#b8892f" stroke-width="11" />
      <rect x="48" y="86" width="12" height="130" fill="#b8892f" />
      <path d="M60 172 h22 v10 h-10 v8 h10 v10 h-22 z" fill="#b8892f" />
      <rect x="44" y="84" width="20" height="8" fill="#8f6a20" />
      ${tag(92, 88, 92, 82, '66 74')}`,
  },
  {
    name: 'Cobble One',
    brand: 'Boulder & Byte',
    price: '$299',
    tagline: 'The smart stone. Now 2% heavier.',
    finePrint: [
      'Battery life: unlimited. Battery: none.',
      'Firmware: firm.',
      'Compatible with gravity.',
      'The previous model is still a rock, but we no longer support it.',
    ],
    badge: 'New: heavier',
    delivery: 'Requires two couriers',
    provenance: 'The ground',
    printBox: { x: 100, y: 176, width: 104 },
    drawing: `
      <path d="M26 118 q2 -46 44 -62 q44 -18 82 12 q32 26 24 58 q-8 26 -60 28 q-88 4 -90 -36 z" fill="#7d858c" />
      <path d="M26 118 q2 -46 44 -62 q20 -8 40 -7 q-46 20 -44 62 q2 30 20 42 q-60 0 -60 -35 z" fill="#969ea5" />
      <circle cx="150" cy="104" r="3.5" fill="#5df08a" />
      <rect x="42" y="164" width="116" height="56" rx="3" fill="#15181b" />
      <style>.rock-print { fill: #dfe5ea; }</style>`,
  },
  {
    name: 'Interior Umbrella',
    brand: 'Parapluie Privé',
    price: '$95',
    tagline: 'For weather you have only heard about.',
    finePrint: [
      'Waterproof: probably. It has never come up.',
      'Not bad luck. Legal prefers “not proven bad luck”.',
      'Do not use outdoors. The outdoors voids the warranty.',
      'Opens by itself, usually in meetings.',
    ],
    badge: 'Indoor use only',
    delivery: 'Arrives dry',
    provenance: 'A hallway',
    printBox: { x: 146, y: 136, width: 78 },
    drawing: `
      <path d="M86 24 v170 q0 20 -17 20 q-15 0 -15 -16" stroke="#5a3a22" stroke-width="5" fill="none" stroke-linecap="round" />
      <path d="M8 104 q8 -72 78 -76 q70 4 78 76 q-13 -12 -26 0 q-13 -12 -26 0 q-13 -12 -26 0 q-13 -12 -26 0 q-13 -12 -26 0 q-13 -12 -26 0 z" fill="#27407a" />
      <path d="M60 104 q0 -52 26 -76 q26 24 26 76 q-13 -12 -26 0 q-13 -12 -26 0 z" fill="#3d5ca6" />
      ${tag(103, 120, 86, 84, '88 112')}`,
  },
  {
    name: 'Monopod Chair',
    brand: 'Studio Wobble',
    price: '$480',
    tagline: 'Three fewer legs. Same price.',
    finePrint: [
      'Legs: 1. Reviews mentioning the floor: 212.',
      'Maximum load: 120 kg or one sudden thought.',
      'Please remain seated. Please.',
      'The other three legs are sold as a stool.',
    ],
    badge: '75% fewer legs',
    delivery: 'Assembly: constant',
    provenance: 'A brave dining room',
    printBox: { x: 100, y: 46, width: 88 },
    drawing: `
      <ellipse cx="102" cy="222" rx="46" ry="5" fill="#000" opacity=".12" />
      <rect x="48" y="22" width="104" height="82" rx="10" fill="#e2b04a" />
      <rect x="56" y="104" width="8" height="28" fill="#9a6b1d" /><rect x="136" y="104" width="8" height="28" fill="#9a6b1d" />
      <rect x="38" y="130" width="124" height="18" rx="7" fill="#e2b04a" />
      <rect x="95" y="148" width="11" height="74" fill="#9a6b1d" />`,
  },
  {
    name: 'Introvert Mug',
    brand: 'Inward',
    price: '$32',
    tagline: 'The handle is on the inside.',
    finePrint: [
      'Capacity: 300 ml, minus your fingers.',
      'Caution: contents hot. You will be the first to know.',
      'Dishwasher safe. Dishwasher uncomfortable.',
      'Do not ask the mug about its weekend.',
    ],
    badge: 'Keeps to itself',
    delivery: 'Left at the door, no knocking',
    provenance: 'The quiet end of the shelf',
    printBox: { x: 100, y: 132, width: 96 },
    drawing: `
      <path d="M40 66 v118 q0 32 60 32 q60 0 60 -32 v-118 z" fill="#5f8f86" />
      <ellipse cx="100" cy="66" rx="60" ry="22" fill="#3b615b" />
      <ellipse cx="100" cy="66" rx="60" ry="22" fill="none" stroke="#86b3aa" stroke-width="4" />
      <path d="M118 80 q-30 6 -30 -12 q0 -16 30 -11" stroke="#86b3aa" stroke-width="7" fill="none" stroke-linecap="round" />
      <style>.mug-print { fill: #f1fbf8; }</style>`,
  },
  {
    name: 'Unopinionated Clock',
    brand: 'Sometime',
    price: '$140',
    tagline: 'It knows. It would rather not say.',
    finePrint: [
      'Time zone: yes.',
      'Right twice a day? We make no such claim.',
      'Silent movement. Silent everything.',
      'For the exact time, consult another clock.',
    ],
    badge: 'Always on time*',
    delivery: 'Arrives eventually',
    provenance: 'A waiting room',
    printBox: { x: 100, y: 108, width: 96 },
    drawing: `
      <circle cx="100" cy="120" r="86" fill="#1f2328" />
      <circle cx="100" cy="120" r="76" fill="#fbfbf8" />
      ${Array.from({ length: 12 }, (_, hour) => `<rect x="98" y="50" width="4" height="${hour % 3 ? 7 : 13}" fill="#1f2328" transform="rotate(${hour * 30} 100 120)" />`).join('')}`,
  },
  {
    name: 'Editor’s Pencil',
    brand: 'Strike & Omit',
    price: '$18',
    tagline: 'An eraser at both ends.',
    finePrint: [
      'Writes: no.',
      'Length: 19 cm. It was 22 cm before review.',
      'Sharpen for more eraser.',
      'This line has been removed.',
    ],
    badge: 'Nothing to add',
    delivery: 'Delivery date removed',
    provenance: 'The margin',
    printBox: { x: 134, y: 98, width: 84 },
    drawing: `
      <rect x="36" y="14" width="22" height="24" rx="8" fill="#e88f97" /><rect x="36" y="202" width="22" height="24" rx="8" fill="#e88f97" />
      <rect x="35" y="34" width="24" height="16" fill="#b9bfc5" /><rect x="35" y="190" width="24" height="16" fill="#b9bfc5" />
      <rect x="36" y="50" width="22" height="140" fill="#f2b61f" /><rect x="43" y="50" width="8" height="140" fill="#ffd25e" />
      ${tag(88, 82, 92, 70, '58 60')}`,
  },
  {
    name: 'Eau de Clause',
    brand: 'Maison Addendum',
    price: '$210',
    tagline: 'A fragrance with conditions.',
    finePrint: [
      'By smelling this you agree to smell like this.',
      'Notes: bergamot, oak, see section 4.',
      'Section 4: see section 2.',
      'Section 2: no.',
    ],
    badge: 'Terms apply',
    delivery: 'As defined in section 3',
    provenance: 'The legal department',
    printBox: { x: 100, y: 146, width: 92 },
    drawing: `
      <rect x="80" y="20" width="40" height="40" rx="3" fill="#23202b" /><rect x="88" y="60" width="24" height="12" fill="#c9a24a" />
      <rect x="38" y="72" width="124" height="146" rx="12" fill="#d9b8c4" stroke="#b98c9d" stroke-width="1.5" />
      <rect x="48" y="104" width="104" height="90" fill="#fffef9" />
      <text x="100" y="126" font-size="13" text-anchor="middle" font-family="Georgia, serif" font-style="italic">Eau de Clause</text>
      <path d="M60 134 h80" stroke="#b98c9d" />`,
  },
  {
    name: 'Small Motivational Poster',
    brand: 'Uplift Dept.',
    price: '$25',
    tagline: 'Big message. Modest delivery.',
    finePrint: [
      'You can do anything.',
      'Except read this from over there.',
      'You came closer. That is called growth.',
      'You may step back now.',
    ],
    badge: 'Reads better up close',
    delivery: 'Arrives rolled, like your eyes',
    provenance: 'A break room',
    printBox: { x: 100, y: 176, width: 110 },
    drawing: `
      <rect x="28" y="16" width="144" height="206" fill="#1d1d1f" /><rect x="35" y="23" width="130" height="192" fill="#f5f3ec" />
      <g text-anchor="middle" font-family="Helvetica, Arial, sans-serif" font-weight="700">
        <text x="100" y="82" font-size="46">YOU</text><text x="100" y="116" font-size="26">CAN DO</text>
        <text x="100" y="138" font-size="16">ALMOST</text><text x="100" y="153" font-size="10">ANYTHING IF</text>
        <text x="100" y="164" font-size="6">YOU JUST BELIEVE THAT</text>
      </g>`,
  },
]

export const glasses: Product = {
  name: 'Glasses',
  brand: 'Fine & Print Optical',
  price: '$0',
  tagline: 'They do what this website does, but always.',
  finePrint: [
    'Wearing these disables the main feature of this website.',
    'We worked very hard on it.',
    'But we understand.',
  ],
  badge: 'You, specifically',
  delivery: 'Sooner would be better',
  provenance: 'Your own best interest',
  printBox: { x: 53, y: 97, width: 62 },
  drawing: `
    <path d="M92 116 q8 -10 16 0" stroke="#26221f" stroke-width="6" fill="none" />
    <path d="M12 108 l-6 -10 M188 108 l6 -10" stroke="#26221f" stroke-width="6" stroke-linecap="round" />
    <circle cx="53" cy="120" r="40" fill="#eef6fa" stroke="#26221f" stroke-width="6" />
    <circle cx="147" cy="120" r="40" fill="#eef6fa" stroke="#26221f" stroke-width="6" />
    <path d="M124 104 q8 -12 22 -14" stroke="#fff" stroke-width="4" fill="none" stroke-linecap="round" />`,
}

export const copy = {
  store: 'Fine & Print',
  motto: 'Purveyors of small details',
  start: {
    title: 'Shopping, narrowed.',
    body: 'Our photos enlarge when you squint at them. For that we need your camera.',
    privacy: 'Video is processed in this browser and never leaves it.',
    accept: 'Enable camera',
    manual: 'Squint manually',
  },
  calibration: {
    title: 'Personal squint fitting',
    steps: [
      'Relax your eyes and look here.',
      'Now here.',
      'And here.',
      'Now squint, as if reading a contract.',
      'Your squint is a size M. It suits you.',
    ],
  },
  smile: { title: 'Smile detected.', body: 'Please take shopping seriously. Zoom will resume when you do.' },
  finale: {
    title: 'You have squinted 14 times.',
    body: 'Customers who squint also buy:',
    share: 'Share this problem',
  },
  footer: 'Nothing here is for sale. That is not a marketing strategy.',
}
