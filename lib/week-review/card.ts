export type ReviewCard = { picture: string; period: string; title: string; summary: string }

const WIDTH = 1080
const MARGIN = 60
const CONTENT = WIDTH - MARGIN * 2

/** Breaks text at spaces, and inside a word only when the word alone is too long. */
export function wrapText(text: string, fits: (line: string) => boolean) {
  const lines: string[] = []
  let line = ''
  for (const word of text.split(/\s+/).filter(Boolean)) {
    if (fits(line ? `${line} ${word}` : word)) {
      line = line ? `${line} ${word}` : word
      continue
    }
    if (line) lines.push(line)
    line = ''
    for (const char of word) {
      if (line && !fits(line + char)) {
        lines.push(line)
        line = ''
      }
      line += char
    }
  }
  if (line) lines.push(line)
  return lines
}

/** Draws the picture with its summary below, as one JPEG. Runs in the browser only. */
export async function drawReviewCard({ picture, period, title, summary }: ReviewCard) {
  const response = await fetch(picture)
  if (!response.ok) throw new Error(`Picture answered ${response.status}`)
  const image = await createImageBitmap(await response.blob())

  const canvas = document.createElement('canvas')
  const context = canvas.getContext('2d')
  if (!context) throw new Error('Canvas is not available')
  const family = getComputedStyle(document.body).fontFamily

  const blocks = [
    { text: period, font: `400 32px ${family}`, color: '#737373', lineHeight: 48, gap: 48 },
    { text: title, font: `700 56px ${family}`, color: '#0a0a0a', lineHeight: 76, gap: 12 },
    { text: summary, font: `400 38px ${family}`, color: '#0a0a0a', lineHeight: 62, gap: 20 },
    { text: '하루 세 줄', font: `400 28px ${family}`, color: '#737373', lineHeight: 40, gap: 48 },
  ].map(({ text, ...style }) => {
    context.font = style.font
    return { ...style, lines: wrapText(text, (line) => context.measureText(line).width <= CONTENT) }
  })

  canvas.width = WIDTH
  canvas.height =
    MARGIN * 2 + CONTENT + blocks.reduce((sum, b) => sum + b.gap + b.lines.length * b.lineHeight, 0)
  // Always light, so a saved card looks the same whatever theme the phone uses.
  context.fillStyle = '#ffffff'
  context.fillRect(0, 0, canvas.width, canvas.height)

  context.save()
  context.beginPath()
  context.roundRect(MARGIN, MARGIN, CONTENT, CONTENT, 48)
  context.clip()
  context.drawImage(image, MARGIN, MARGIN, CONTENT, CONTENT)
  context.restore()

  context.textBaseline = 'middle'
  let y = MARGIN + CONTENT
  for (const block of blocks) {
    y += block.gap
    context.font = block.font
    context.fillStyle = block.color
    for (const line of block.lines) {
      context.fillText(line, MARGIN, y + block.lineHeight / 2)
      y += block.lineHeight
    }
  }

  return new Promise<Blob>((resolve, reject) =>
    canvas.toBlob((blob) => (blob ? resolve(blob) : reject(new Error('Card was not encoded'))), 'image/jpeg', 0.92)
  )
}
