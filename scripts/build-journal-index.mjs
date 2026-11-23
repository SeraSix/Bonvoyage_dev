import { readdir, readFile, writeFile, access } from 'node:fs/promises'
import { join } from 'node:path'
import { fileURLToPath } from 'node:url'

const root = fileURLToPath(new URL('../public/journals/', import.meta.url))
const entries = []
for (const dir of await readdir(root, {withFileTypes:true})) {
  if (!dir.isDirectory()) continue
  try {
    const folder = join(root, dir.name)
    await access(join(folder, 'index.html'))
    const meta = JSON.parse(await readFile(join(folder, 'meta.json'), 'utf8'))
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
    entries.push({...entry, url:'./journals/' + encodeURIComponent(dir.name) + '/index.html'})
  } catch (error) {
    throw Error(dir.name + '（meta.json / index.html） ' + error.message)
  }
}
entries.sort((a,b) => a.date.localeCompare(b.date) || a.url.localeCompare(b.url))
await writeFile(join(root,'index.json'),JSON.stringify(entries))
console.log('已生成 ' + entries.length + ' 篇日记的索引')
