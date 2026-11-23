import { readdir, readFile, writeFile, rename, access } from 'node:fs/promises'
import { join } from 'node:path'
import { fileURLToPath, pathToFileURL } from 'node:url'

export const root = fileURLToPath(new URL('../public/journals/', import.meta.url))
export function validateMeta(meta) {
  const entry = {}
  for (const key of ['title','date','placeName','regionId']) {
    if (typeof meta[key] !== 'string' || !meta[key].trim()) throw Error(key + ' 应为非空文本')
    entry[key] = meta[key].trim()
  }
  const date = new Date(entry.date + 'T00:00:00Z')
  if (!/^\d{4}-\d{2}-\d{2}$/.test(entry.date) || !Number.isFinite(date.getTime()) ||
      date.toISOString().slice(0,10) !== entry.date) throw Error('date 应为有效的 YYYY-MM-DD 日期')
  for (const [key, limit] of [['latitude',90],['longitude',180]]) {
    if (!Number.isFinite(meta[key]) || Math.abs(meta[key]) > limit) throw Error(key + ' 坐标无效')
    entry[key] = meta[key]
  }
  return entry
}

export async function buildIndex() {
  const entries = []
  for (const dir of await readdir(root, {withFileTypes:true})) {
    if (!dir.isDirectory()) continue
    try {
      const folder = join(root, dir.name)
      await access(join(folder, 'index.html'))
      const meta = JSON.parse(await readFile(join(folder, 'meta.json'), 'utf8'))
      entries.push({...validateMeta(meta), url:'./journals/' + encodeURIComponent(dir.name) + '/index.html'})
    } catch (error) {
      throw Error(dir.name + '（meta.json / index.html） ' + error.message)
    }
  }
  entries.sort((a,b) => a.date.localeCompare(b.date) || a.url.localeCompare(b.url))
  const temp = join(root,'index.json.tmp')
  await writeFile(temp, JSON.stringify(entries))
  await rename(temp, join(root,'index.json'))
  console.log('已生成 ' + entries.length + ' 篇日记的索引')
}

if (process.argv[1] && pathToFileURL(process.argv[1]).href === import.meta.url) await buildIndex()
