import { createHash, randomUUID } from 'node:crypto'
import { access, copyFile, lstat, mkdir, mkdtemp, readFile, rename, rm, writeFile } from 'node:fs/promises'
import { join, resolve } from 'node:path'
import { buildIndex, root, validateMeta } from './build-journal-index.mjs'

const api = '/api/editor/journals'
const local = new Set(['localhost', '127.0.0.1', '[::1]'])
const escape = value => String(value ?? '').replace(/[&<>"']/g, c =>
  ({ '&':'&amp;', '<':'&lt;', '>':'&gt;', '"':'&quot;', "'":'&#39;' })[c])

function check(condition, message) {
  if (!condition) throw Error(message)
}

function mediaPath(value) {
  check(/^\.\/media\/[\w-]+\.[\w]+$/.test(value), '无效的媒体路径')
  return value
}

export function renderJournal(meta, content, legacy=false) {
  check(content.version === 1 && Array.isArray(content.blocks), '此正文版本无法编辑')
  const body = content.blocks.map(block => {
    if (['paragraph','heading'].includes(block.type)) {
      check(typeof block.text === 'string', '缺少正文')
      const tag = block.type === 'heading' ? 'h2' : 'p'
      return '<'+tag+'>'+escape(block.text).replaceAll('\n','<br>')+'</'+tag+'>'
    }
    check(['image','video'].includes(block.type), '含有未知内容块，已停止编辑')
    const src = mediaPath(block.src)
    const media = block.type === 'image'
      ? `<img src="${src}" alt="${escape(block.alt)}">`
      : `<video controls playsinline preload="metadata" src="${src}"${block.poster ? ' poster="'+mediaPath(block.poster)+'"' : ''}></video>`
    return `<figure>${media}<figcaption>${escape(block.caption)}</figcaption></figure>`
  }).join('\n')
  const header=legacy ? '<a href="../../">← 返回地球仪</a><span>足迹地球仪</span>' :
    '<a href="../../" data-ui="← 返回地球仪">← 返回地球仪</a><span data-ui="足迹地球仪">足迹地球仪</span><button type="button" data-language-toggle>English</button>'
  return `<!doctype html>
<html lang="zh-CN"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1">
<title>${escape(meta.title)} · 我的足迹</title><link rel="stylesheet" href="../../styles/journal.css">${legacy?'':'<script type="module" src="../../i18n.js"></script>'}</head>
<body><header>${header}</header>
<main><article><p class="meta"><time>${escape(meta.date)}</time>　/　${escape(meta.placeName)}</p>
<h1>${escape(meta.title)}</h1><section>${body}</section></article></main></body></html>\n`
}

async function load(slug) {
  const folder = join(root, slug)
  check((await lstat(folder)).isDirectory(), '无效的日记目录')
  const [meta, content, html] = await Promise.all(['meta.json','content.json','index.html'].map(async name => {
    const path = join(folder,name)
    check((await lstat(path)).isFile(), '需要常规日记文件')
    const data = await readFile(path,'utf8')
    return name === 'index.html' ? data.replaceAll('\r\n','\n') : JSON.parse(data)
  }))
  check(html === renderJournal(meta,content) || html === renderJournal(meta,content,true), '阅读页包含手写修改，请在文件中编辑')
  return {meta, content, revision:createHash('sha256').update(JSON.stringify([meta,content])).digest('hex')}
}

async function save(form, slug) {
  const meta = validateMeta(JSON.parse(form.get('meta')))
  const content = JSON.parse(form.get('content'))
  const existing = Boolean(slug)
  if (existing) {
    const current = await load(slug)
    check(current.revision === form.get('revision'), '日记已更新，请重新载入')
  }
  slug ||= meta.date+'-'+randomUUID().slice(0,8)
  const folder = join(root,slug)
  const temp = await mkdtemp(resolve(root,'../../.journal-save-'))
  const draft = join(temp,'draft')
  const files = [], rollback = []
  let cleanup = true
  try {
    await mkdir(join(draft,'media'),{recursive:true})
    if (existing) {
      await mkdir(join(folder,'media'),{recursive:true})
      check((await lstat(join(folder,'media'))).isDirectory(),'媒体目录无效')
    }
    for (const block of content.blocks) {
      if (block.upload) {
        const file = form.get(block.upload)
        const ext = {'image/png':'png','image/jpeg':'jpg','image/webp':'webp','image/gif':'gif'}[file?.type]
        check(block.type === 'image' && ext && file.size, '请选择 JPG、PNG、WebP 或 GIF 图片')
        block.src = './media/'+randomUUID()+'.'+ext
        await writeFile(join(draft,block.src),Buffer.from(await file.arrayBuffer()))
        files.push(block.src)
        delete block.upload
      }
      for (const path of [block.src,block.poster].filter(Boolean)) {
        await access(join(files.includes(path) ? draft : folder, mediaPath(path)))
      }
    }
    const html = renderJournal(meta,content)
    for (const [name,data] of Object.entries({'meta.json':meta,'content.json':content})) {
      await writeFile(join(draft,name),JSON.stringify(data,null,2)+'\n')
    }
    await writeFile(join(draft,'index.html'),html)
    if (existing) {
      for (const name of [...files,'meta.json','content.json','index.html']) {
        const dest = join(folder,name)
        const backup = files.includes(name) ? null : join(temp,name)
        if (backup) await copyFile(dest,backup)
        await rename(join(draft,name),dest)
        rollback.push(()=>backup ? rename(backup,dest) : rm(dest))
      }
    } else {
      await rename(draft,folder)
      rollback.push(()=>rename(folder,draft))
    }
    await buildIndex()
    return {url:'/journals/'+encodeURIComponent(slug)+'/index.html'}
  } catch (error) {
    cleanup=false
    for (const undo of rollback.reverse()) await undo()
    cleanup=true
    throw error
  } finally {
    if (cleanup) await rm(temp,{recursive:true,force:true})
  }
}

export function journalEditor() {
  let queue = Promise.resolve()
  return {name:'local-journal-editor',configureServer(server) {
    server.middlewares.use(async (req,res,next)=>{
      const path = (req.url || '').split('?')[0]
      const page = /^\/journals\/([^/]+)\/(?:index\.html)?$/.exec(path)
      if (!page && path !== api && !path.startsWith(api+'/')) return next()
      try {
        const origin = new URL('http://'+req.headers.host)
        const peer = req.socket.remoteAddress
        check(local.has(origin.hostname) && ['127.0.0.1','::1','::ffff:127.0.0.1'].includes(peer),'编辑器仅限本机')
        const slug = decodeURIComponent(page?.[1] ?? path.slice(api.length+1))
        check(!slug || /^[\p{L}\p{N}_-][\p{L}\p{N}._-]*$/u.test(slug),'无效的日记名称')
        if (page) {
          const {meta,content} = await load(slug)
          res.setHeader('Content-Type','text/html; charset=utf-8')
          return res.end(renderJournal(meta,content).replace('</header>',`<a data-ui="编辑日记" href="/editor/?journal=${encodeURIComponent(slug)}">编辑日记</a></header>`))
        }
        res.setHeader('Content-Type','application/json; charset=utf-8')
        if (req.method === 'GET' && slug) return res.end(JSON.stringify(await load(slug)))
        check(req.headers.origin === origin.origin,'无效的保存来源')
        check(req.method === (slug ? 'PUT' : 'POST'),'不支持此操作')
        const chunks = []
        let bytes = 0
        for await (const chunk of req) {
          bytes += chunk.length
          check(bytes <= 32*1024*1024,'每次保存上传总量上限为 32 MB')
          chunks.push(chunk)
        }
        const form = await new Response(Buffer.concat(chunks),{headers:{'content-type':req.headers['content-type']}}).formData()
        const task = queue.then(()=>save(form,slug))
        queue = task.catch(()=>{})
        res.end(JSON.stringify(await task))
      } catch (error) {
        if (page) return next()
        res.statusCode=400
        res.end(JSON.stringify({error:error.code==='ENOENT'?'缺少可编辑正文或媒体文件':error.message}))
      }
    })
  }}
}
