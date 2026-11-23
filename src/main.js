import './home.css'
import { label } from '../public/i18n.js'
import { createGlobe } from './globe.js'

async function start() {
  if (import.meta.env.DEV && ['localhost','127.0.0.1','[::1]'].includes(location.hostname)) {
    const link = document.createElement('a')
    link.href = '/editor/'
    label(link,'＋ 新建日记')
    document.querySelector('.head-right').replaceChildren(link)
  }
  const response = await fetch('./journals/index.json')
  if (!response.ok) throw Error('日记索引加载失败')
  const entries = await response.json()
  const pad = n => String(n).padStart(2,'0')
  document.querySelector('#count').textContent = pad(entries.length)
  document.querySelector('#regions').textContent = pad(new Set(entries.map(e=>e.regionId)).size)
  for (const [i,entry] of entries.entries()) {
    const link = document.createElement('a')
    link.className = 'row'
    link.href = entry.url
    link.innerHTML = '<span class="num"></span><div><strong></strong><small></small></div><span class="arrow">↗</span>'
    link.querySelector('.num').textContent = pad(i+1)
    link.querySelector('strong').textContent = entry.title
    link.querySelector('small').textContent = entry.placeName + '  /  ' + entry.date.replaceAll('-','.')
    document.querySelector('#list').append(link)
  }
  const globe = await createGlobe(document.querySelector('#globe'), entries, entry => location.assign(entry.url))
  document.querySelector('#reset').onclick = globe.reset
  document.querySelector('#zoom-in').onclick = globe.zoomIn
  document.querySelector('#zoom-out').onclick = globe.zoomOut
}
start().catch(e => { label(document.querySelector('#globe'),'地球仪加载失败，请刷新重试。'); console.error(e) })
