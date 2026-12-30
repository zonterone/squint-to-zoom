import type { Product } from './content'

const PRINT_CLASSES: Record<string, string> = {
  'Pre-Burned Candle': 'candle-print',
  'Cobble One': 'rock-print',
  'Introvert Mug': 'mug-print',
}

export function art(product: Product, shownWidthPx: number) {
  const printPx = 3.7
  const size = (printPx * 200) / shownWidthPx
  const { x, y, width } = product.printBox
  const lines = product.finePrint.flatMap((sentence) => wrap(sentence, Math.floor(width / (size * 0.5))))
  return `
    <div class="art" style="width:${shownWidthPx}px">
      <svg viewBox="0 0 200 240" role="img" aria-label="${product.name}" font-family="Helvetica, Arial, sans-serif">
        ${product.drawing}
        <text class="${PRINT_CLASSES[product.name] ?? ''}" font-size="${size}" text-anchor="middle">
          ${lines.map((line, index) => `<tspan x="${x}" y="${y + size + index * size * 1.38}">${line}</tspan>`).join('')}
        </text>
      </svg>
    </div>`
}

function wrap(sentence: string, maxChars: number) {
  const lines = ['']
  for (const word of sentence.split(' ')) {
    const candidate = `${lines.at(-1)} ${word}`.trim()
    if (candidate.length > maxChars && lines.at(-1)) lines.push(word)
    else lines[lines.length - 1] = candidate
  }
  return lines
}
