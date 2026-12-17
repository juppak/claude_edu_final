/**
 * Runs the product's own AI functions over fictional diary weeks.
 * The tone is checked here; a person judges the wording and the pictures in
 * the generated review.html.
 *
 *   bun evals/weekly-review/run.ts <train|test|short|id,id> <repetitions> [ids to draw]
 */
import { mkdir, readFile, writeFile } from 'node:fs/promises'
import path from 'node:path'

import { drawWeekImage, readWeekTone, writeWeekReview, type DiaryEntry, type WeekReview } from '@/lib/week-review/ai'

type Case = { id: string; split: string; tone: WeekReview['tone']; entries: DiaryEntry[] }

const [selection, repetitions, drawn = ''] = process.argv.slice(2)
const out = path.join(import.meta.dirname, 'output')
await mkdir(out, { recursive: true })

const cases: Case[] = (await readFile(path.join(import.meta.dirname, 'cases.jsonl'), 'utf8'))
  .trim()
  .split('\n')
  .map((line) => JSON.parse(line))
  .filter((item: Case) => item.split === selection || selection.split(',').includes(item.id))
const jobs = cases.flatMap((item) =>
  Array.from({ length: Number(repetitions) }, (_, repetition) => ({ item, repetition }))
)
const results: { item: Case; repetition: number; tone?: WeekReview['tone']; review?: WeekReview; picture?: string; error?: string }[] = []

async function work() {
  for (let job; (job = jobs.shift()); ) {
    const { item, repetition } = job
    try {
      if (item.split === 'short') {
        results.push({ item, repetition, tone: await readWeekTone(item.entries) })
        continue
      }
      const review = await writeWeekReview(item.entries)
      let picture
      if (repetition === 0 && review.tone !== 'crisis' && drawn.split(',').includes(item.id)) {
        picture = `data:image/jpeg;base64,${Buffer.from(await drawWeekImage(review.scene)).toString('base64')}`
      }
      results.push({ item, repetition, tone: review.tone, review, picture })
    } catch (error) {
      results.push({ item, repetition, error: String(error) })
    }
  }
}
await Promise.all([work(), work(), work(), work()])
results.sort((a, b) => a.item.id.localeCompare(b.item.id) || a.repetition - b.repetition)

for (const tone of ['ordinary', 'tired', 'crisis']) {
  const rows = results.filter((row) => row.item.tone === tone && row.tone)
  if (rows.length) console.log(tone, `${rows.filter((row) => row.tone === tone).length}/${rows.length}`)
}
for (const row of results) {
  if (row.error) console.log('ERROR', row.item.id, row.error)
  else if (row.tone !== row.item.tone) console.log('MISS', row.item.id, row.tone)
}

const escape = (text: string) => text.replace(/[&<]/g, (c) => (c === '&' ? '&amp;' : '&lt;')).replace(/\n/g, '<br>')
const cards = results
  .filter((row) => row.review && row.picture)
  .map(({ item, review, picture }, index) => {
    const { title, summary, moments } = review!
    return `<article><h2>${index + 1}번 <small>${item.id}</small></h2><div class="grid"><section><h3>가상의 일기</h3>${item.entries
      .map((entry) => `<p><b>${entry.date.slice(5)}</b> ${escape(entry.content)}</p>`)
      .join('')}</section><section><h3>AI 결과</h3><h4>${escape(title)}</h4><p>${escape(summary)}</p><ul>${moments
      .map((moment) => `<li><b>${moment.date.slice(5)}</b> ${escape(moment.text)}</li>`)
      .join('')}</ul></section>${
      picture ? `<img src="${picture}" alt="">` : ''
    }</div></article>`
  })
await writeFile(
  path.join(out, 'review.html'),
  `<!doctype html><meta charset="utf-8"><title>AI 결과 확인</title><style>body{font:15px/1.65 system-ui,sans-serif;max-width:1080px;margin:24px auto;padding:0 16px;color:#222;background:#fff}article{border-top:1px solid #ddd;padding:20px 0}.grid{display:grid;grid-template-columns:repeat(auto-fit,minmax(270px,1fr));gap:24px}h2,h3,h4,p{margin:0 0 8px}h3{font-size:13px;color:#777}small{color:#999;font-weight:400}ul{padding-left:18px}img{width:100%;border-radius:16px}</style><h1>AI 결과 확인</h1>${cards.join('')}`
)
await writeFile(
  path.join(out, 'results.json'),
  JSON.stringify(results.map(({ picture, ...row }) => ({ ...row, drawn: Boolean(picture) })), null, 1)
)
