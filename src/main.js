import './home.css'
import { label } from '../public/i18n.js'
import { createGlobe } from './globe.js'
import { makeStamp } from './stamp.js'
import { displayPlaceName } from './place-name.js'

import { auth, db, requireUser, journalUrl } from './cloud.js'

async function start() {
  document.querySelector('.viewer').open = !matchMedia('(max-width:740px)').matches
  await requireUser()
  const link=document.createElement('a')
  link.href=import.meta.env.BASE_URL+'editor/'
  label(link,'＋ 新建日记')
  link.className = 'primary'
  const logout=document.createElement('button')
  label(logout,'退出登录')
  logout.onclick=async ()=>{
    try {
      await auth.signOut()
      location.replace(import.meta.env.BASE_URL+'login/')
    } catch { label(logout,'退出失败，请重试') }
  }
  document.querySelector('.head-right').replaceChildren(link,logout)
  const {data,error}=await db.from('journals').select('id,meta')
  if(error)throw Error('日记加载失败，请检查数据库配置')
  const entries=data.map(row=>({...row.meta,url:journalUrl(row.id)})).sort((a,b)=>b.date.localeCompare(a.date))
  const pad = n => String(n).padStart(2,'0')
  document.querySelector('#count').textContent = pad(entries.length)
  document.querySelector('#regions').textContent = pad(new Set(entries.map(e=>e.regionId)).size)
  if (!entries.length) label(document.querySelector('#archive-status'),'新建第一篇日记，收集第一枚印章。')
  const list = document.querySelector('#list')
  const updateStamps = entries.map(entry => {
    const link = document.createElement('a')
    link.className = 'entry'
    link.href = entry.url
    const title=document.createElement('strong'), date=document.createElement('time')
    title.textContent=entry.title
    date.dateTime=date.textContent=entry.date
    list.append(link)
    return () => {
      const place = displayPlaceName(entry)
      link.setAttribute('aria-label',[entry.title,place,entry.date].join(' · '))
      link.replaceChildren(makeStamp(entry,place),title,date)
    }
  })
  function refreshPlaces() {
    for (const update of updateStamps) update()
  }
  refreshPlaces()
  document.addEventListener('ui-language',refreshPlaces)
  const host=document.querySelector('#globe')
  let globe
  try { globe=await createGlobe(host,entries,entry=>location.assign(entry.url)) }
  catch {
    label(host,'地球仪加载失败，请检查 WebGL 或刷新页面')
    document.querySelector('.view-controls').hidden=true
    return
  }
  document.querySelector('#reset').onclick = globe.reset
  document.querySelector('#zoom-in').onclick = globe.zoomIn
  document.querySelector('#zoom-out').onclick = globe.zoomOut
}
start().catch(e => { label(document.querySelector('#archive-status'),e.message); console.error(e) })
