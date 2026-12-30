export const SANS = 'Helvetica, Arial, sans-serif'
export const SERIF = 'Georgia, serif'

const ruler = document.createElement('canvas').getContext('2d')!

export function label(text: string, y: number, maxSize: number, maxWidth: number, font: string, ink = '#000') {
  const size = Math.min(maxSize, maxWidth / widthInEms(text, font))
  const [, style = '', family] = font.match(/^(italic|700)? ?(.*)$/)!
  const styling = { italic: 'font-style="italic"', 700: 'font-weight="700"' }[style] ?? ''
  return `<text x="100" y="${y}" font-size="${size}" text-anchor="middle" font-family="${family}" ${styling} fill="${ink}">${text}</text>`
}

export function wrap(sentence: string, maxEms: number) {
  const lines = ['']
  for (const word of sentence.split(' ')) {
    const candidate = `${lines.at(-1)} ${word}`.trim()
    if (lines.at(-1) && widthInEms(candidate, SANS) > maxEms) lines.push(word)
    else lines[lines.length - 1] = candidate
  }
  return lines
}

function widthInEms(text: string, font: string) {
  ruler.font = font.replace(/^(italic |700 )?/, '$1100px ')
  return ruler.measureText(text).width / 100
}
