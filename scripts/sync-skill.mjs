import { readFile, writeFile } from 'node:fs/promises'

const sourceUrl = new URL('../skills/60s/SKILL.md', import.meta.url)
const targetUrl = new URL('../src/skill-md.json', import.meta.url)

const source = await readFile(sourceUrl, 'utf8')
const content = source.replace(/\r\n?/g, '\n')

await writeFile(targetUrl, JSON.stringify({ content }, null, 2) + '\n')
console.log('Synced src/skill-md.json from skills/60s/SKILL.md')
