import countries from '../data/regions/regions.json'
import { t, language, label, translate, errorText } from '../public/i18n.js'
import locations from './region-locations.json'
import { createGlobe } from '../src/globe.js'

const $ = selector => document.querySelector(selector)
const form = $('#journal')
const fields = form.elements
const slug = new URLSearchParams(location.search).get('journal')
const api = '/api/editor/journals' + (slug ? '/' + encodeURIComponent(slug) : '')
const blocks = []
const uploads = new Map()
let revision = '', dirty = false
let selectedRegionId = ''
let originalMeta, selectedPlaceName = ''

function setupRegionPicker(land) {
  const countrySelect = $('#country-picker')
  const adminSelect = $('#admin1-picker')
  const result = $('#selection-result')
  const name = entry => language==='en' ? entry.nameEn : entry.nameZh || entry.nameEn
  const available = countries.map(entry=>({
    ...entry, regions:entry.regions.filter(region=>Object.hasOwn(locations,region.regionId))
  })).filter(entry=>entry.regions.length)
  let country
  let globe, loading=false
  const status=$('#preview-status')
  function highlight(id) {
    selectedRegionId=id
    if (!globe)return
    const matched=globe.highlightRegion(id,locations[id]?.[1])
    label(status,id && !matched ? '此区域暂无匹配边界' : '')
  }
  async function openPreview() {
    if (!$('#location').open || globe || loading)return
    loading=true
    label(status,'正在加载地球仪…')
    try {
      globe=await createGlobe($('#region-globe'),[],null,land,'/globe/region-mask.png')
      highlight(selectedRegionId)
    } catch {
      label(status,'地球仪加载失败，请检查 WebGL 或刷新页面')
    } finally { loading=false }
  }
  $('#location').addEventListener('toggle',openPreview)
  openPreview()
  country=available.find(c=>c.regions.some(r=>r.regionId===originalMeta?.regionId))
  let region=country?.regions.find(r=>r.regionId===originalMeta.regionId)
  let legacy=Boolean(originalMeta && !country)
  function refresh() {
    const options=(entries,prompt)=>[new Option(t(prompt),''),...entries.map(e=>new Option(name(e),e.countryCode ?? e.regionId))]
    countrySelect.replaceChildren(...options(available,'请选择国家'))
    countrySelect.value=country?.countryCode || ''
    countrySelect.required=!legacy
    adminSelect.required=country?.selectionLevel==='admin1'
    $('#admin1-field').hidden=!adminSelect.required
    adminSelect.replaceChildren(...options(adminSelect.required ? country.regions : [],'请选择一级行政区'))
    adminSelect.value=region?.regionId || ''
    if (region) {
      const path=adminSelect.required ? [country,region] : [country]
      // Persist the canonical catalog place name independently of the UI language.
      selectedPlaceName=path.map(e=>e.nameZh || e.nameEn).join(' / ')
      result.textContent=path.map(name).join(' / ')+(language==='en'?' ('+selectedRegionId+')':'（'+selectedRegionId+'）')
    } else {
      result.textContent=legacy ? t('保留原日记地点')+' · '+originalMeta.placeName : t(country?'请选择一级行政区':'尚未选择区域')
    }
  }
  function select() { highlight(region?.regionId || ''); refresh() }
  countrySelect.onchange=()=>{
    legacy=false
    country=available.find(c=>c.countryCode===countrySelect.value)
    region=country?.selectionLevel==='country' ? country.regions[0] : undefined
    select()
  }
  adminSelect.onchange=()=>{region=country.regions.find(r=>r.regionId===adminSelect.value);select()}
  document.addEventListener('ui-language',refresh)
  select()
}

function button(text, action) {
  const el = document.createElement('button')
  el.type = 'button'
  el.textContent = text
  el.onclick = action
  return el
}

function sortHandle(row, index) {
  const handle = document.createElement('button')
  handle.type = 'button'
  handle.className = 'handle'
  handle.textContent = '⠿'
  handle.dataset.uiTitle = '拖动排序，或用上下方向键移动'
  handle.dataset.uiLabel = '移动内容块'
  function move(to) {
    if (to === index || to < 0 || to >= blocks.length) return
    blocks.splice(to,0,blocks.splice(index,1)[0])
    changed()
    $('#blocks').children[to].querySelector('.handle').focus({preventScroll:true})
  }
  handle.onkeydown = e => {
    if (!['ArrowUp','ArrowDown'].includes(e.key)) return
    e.preventDefault()
    move(index + (e.key === 'ArrowUp' ? -1 : 1))
  }
  handle.onpointerdown = e => {
    if (!e.isPrimary || e.button !== 0) return
    const others = [...row.parentNode.children].filter(el=>el!==row)
    if (!others.length) return
    const marker = document.createElement('div')
    marker.className = 'drop-line'
    document.body.append(marker)
    handle.setPointerCapture(e.pointerId)
    let y=e.clientY, frame, to=index, dragged=false
    function updateTarget() {
        const rects = others.map(el=>el.getBoundingClientRect())
        to = rects.findIndex(r=>y < r.top+r.height/2)
        if (to<0) to=others.length
        const edge=rects[to] || rects.at(-1)
        Object.assign(marker.style,{left:edge.left+'px',width:edge.width+'px',top:(rects[to]?edge.top:edge.bottom)+'px',display:'block'})
    }
    function track() {
      if (dragged) {
        const speed = y<50 ? -12 : y>innerHeight-50 ? 12 : 0
        if (speed) window.scrollBy(0,speed)
        updateTarget()
      }
      frame=requestAnimationFrame(track)
    }
    handle.onpointermove = event => {
      if (event.pointerId!==e.pointerId) return
      y=event.clientY
      if (Math.abs(y-e.clientY)>4) { dragged=true;row.classList.add('dragging') }
    }
    function finish(event) {
      if (event.pointerId!==e.pointerId) return
      cancelAnimationFrame(frame)
      if (event.type==='pointerup' && dragged) {y=event.clientY;updateTarget()}
      marker.remove()
      row.classList.remove('dragging')
      handle.onpointermove=handle.onpointerup=handle.onlostpointercapture=handle.onpointercancel=null
      if (dragged && event.type==='pointerup') move(to)
    }
    handle.onpointerup=handle.onlostpointercapture=handle.onpointercancel=finish
    track()
  }
  return handle
}

function drawBlocks() {
  $('#blocks').replaceChildren(...blocks.map((block,index)=>{
    const row = document.createElement('div')
    row.className = 'block'
    row.append(sortHandle(row,index))
    function field(key, name, multiline=false) {
      const label = document.createElement('label')
      const input = document.createElement(multiline ? 'textarea' : 'input')
      input.dataset.uiPlaceholder = input.dataset.uiLabel = name
      input.className = key==='text' ? block.type : 'caption'
      if (multiline) input.rows=1
      input.value = block[key] || ''
      input.oninput = ()=>{block[key]=input.value}
      label.append(input)
      row.append(label)
    }
    if (block.type === 'paragraph' || block.type === 'heading') {
      field('text',block.type === 'heading' ? '小标题' : '段落',block.type === 'paragraph')
    } else {
      const media = document.createElement(block.type === 'video' ? 'video' : 'img')
      media.src = uploads.get(block.upload)?.url || '/journals/'+encodeURIComponent(slug)+'/'+block.src
      media.controls = true
      row.append(media)
      if (block.type === 'image') field('alt','图片描述')
      field('caption','说明')
    }
    const remove=button('×',()=>{
      const upload = uploads.get(block.upload)
      if (upload) {URL.revokeObjectURL(upload.url);uploads.delete(block.upload)}
      blocks.splice(index,1)
      changed()
    })
    remove.className='remove'
    remove.dataset.uiTitle=remove.dataset.uiLabel='移除内容块'
    row.append(remove)
    return row
  }))
  translate($('#blocks'))
}
function changed() { dirty=true; drawBlocks() }
for (const type of ['paragraph','heading']) {
  $('#'+type).onclick=()=>{blocks.push({type,text:''});changed();$('#blocks .block:last-child label :is(input,textarea)').focus()}
}
$('#image').onclick=()=>$('#upload').click()
$('#upload').onchange=e=>{
  for (const file of e.target.files) {
    const key=crypto.randomUUID()
    uploads.set(key,{file,url:URL.createObjectURL(file)})
    blocks.push({type:'image',upload:key,alt:'',caption:''})
  }
  e.target.value=''
  changed()
}

form.oninput=()=>{dirty=true}
form.addEventListener('invalid',e=>{
  const details=e.target.closest('details')
  if(details) details.open=true
},true)
window.addEventListener('beforeunload',e=>{if(dirty){e.preventDefault();e.returnValue=''}})
form.onsubmit=async e=>{
  e.preventDefault()
  const submit=form.querySelector('[type=submit]')
  if(submit.disabled)return
  submit.disabled=true
  form.inert=true
  label($('#status'),'正在保存…')
  try {
    const meta=Object.fromEntries(new FormData(form))
    if (selectedRegionId && selectedRegionId!==originalMeta?.regionId) {
      const [latitude,longitude]=locations[selectedRegionId]
      Object.assign(meta,{regionId:selectedRegionId,placeName:selectedPlaceName,latitude,longitude})
    } else {
      const {regionId,placeName,latitude,longitude}=originalMeta
      Object.assign(meta,{regionId,placeName,latitude,longitude})
    }
    const body=new FormData()
    body.set('meta',JSON.stringify(meta))
    body.set('content',JSON.stringify({version:1,blocks}))
    body.set('revision',revision)
    for(const [key,{file}] of uploads) body.set(key,file)
    const response=await fetch(api,{method:slug?'PUT':'POST',body})
    const result=await response.json()
    if(!response.ok)throw Error(result.error)
    dirty=false
    location.assign(result.url)
  } catch(error) {
    showError(error)
    submit.disabled=false
    form.inert=false
  }
}

async function init() {
  form.inert=true
  if(slug) {
    const response=await fetch(api)
    const data=await response.json()
    if(!response.ok)throw Error(data.error)
    originalMeta=data.meta
    for(const [key,value] of Object.entries(data.meta)) if(fields[key])fields[key].value=value
    blocks.push(...data.content.blocks)
    revision=data.revision
    label($('#editor-mode'),'编辑日记')
  } else {
    fields.date.value=new Date().toLocaleDateString('sv-SE')
    blocks.push({type:'paragraph',text:''})
  }
  drawBlocks()
  const land=await (await fetch('/globe/land.json')).json()
  setupRegionPicker(land)
  form.inert=false
}
function showError(error) {
  const status=$('#status')
  delete status.dataset.ui
  status.dataset.error=error.message
  status.textContent=errorText(error.message)
}
document.addEventListener('ui-language',()=>{
  const status=$('#status')
  if(status.dataset.error && !status.hasAttribute('data-ui')) status.textContent=errorText(status.dataset.error)
})
init().catch(showError)
