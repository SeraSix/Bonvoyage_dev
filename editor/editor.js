import countries from '../data/regions/regions.json'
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

function setupRegionPicker(land) {
  const countrySelect = $('#country-picker')
  const adminSelect = $('#admin1-picker')
  const result = $('#selection-result')
  const name = entry => entry.nameZh || entry.nameEn
  let country
  let globe, loading=false
  const status=$('#preview-status')
  function highlight(id) {
    selectedRegionId=id
    if (!globe)return
    const matched=globe.highlightRegion(id)
    status.textContent=id && !matched ? '此区域暂无匹配边界' : ''
  }
  async function openPreview() {
    if (!$('#location').open || globe || loading)return
    loading=true
    status.textContent='正在加载地球仪…'
    try {
      globe=await createGlobe($('#region-globe'),[],null,land,'/globe/region-mask.png')
      highlight(selectedRegionId)
    } catch {
      status.textContent='地球仪加载失败，请检查 WebGL 或刷新页面'
    } finally { loading=false }
  }
  $('#location').addEventListener('toggle',openPreview)
  openPreview()
  for (const entry of countries) countrySelect.add(new Option(name(entry),entry.countryCode))

  function show(region) {
    highlight(region.regionId)
    const labels = [name(country)]
    if (country.selectionLevel === 'admin1') labels.push(name(region))
    result.textContent = labels.join(' / ') + '（' + selectedRegionId + '）'
  }
  countrySelect.onchange = () => {
    country = countries.find(entry => entry.countryCode === countrySelect.value)
    highlight('')
    adminSelect.replaceChildren(new Option('请选择一级行政区',''))
    $('#admin1-field').hidden = country?.selectionLevel !== 'admin1'
    result.textContent = '尚未选择区域'
    if (!country) return
    if (country.selectionLevel === 'country') {
      show(country.regions[0])
      return
    }
    for (const region of country.regions) adminSelect.add(new Option(name(region),region.regionId))
    adminSelect.disabled = !country.regions.length
    result.textContent = adminSelect.disabled ? '该国家或地区暂无一级行政区数据' : '请选择一级行政区'
  }
  adminSelect.onchange = () => {
    const region = country.regions.find(entry => entry.regionId === adminSelect.value)
    if (region) show(region)
    else { highlight(''); result.textContent = '请选择一级行政区' }
  }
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
  handle.title = '拖动排序，或用上下方向键移动'
  handle.setAttribute('aria-label', '调整第 '+(index+1)+' 块的位置')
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
      input.placeholder = name
      input.setAttribute('aria-label',name)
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
    remove.title='移除内容块'
    remove.setAttribute('aria-label','移除第 '+(index+1)+' 块')
    row.append(remove)
    return row
  }))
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

// Use the same offline land samples as the globe, projected onto a flat map.
function setupMap({points,regions}) {
  const canvas=$('#map'), ctx=canvas.getContext('2d')
  const {width:w,height:h}=canvas
  let zoom=1, centerX=0, centerY=0
  const wrap=lon=>((lon+540)%360)-180
  function project(lon,lat) {
    return [w/2+wrap(lon-centerX)*w*zoom/360,h/2-(lat-centerY)*h*zoom/180]
  }
  function draw() {
    ctx.clearRect(0,0,w,h)
    ctx.fillStyle='#5a98d1'
    for(let i=0;i<points.length;i+=3) {
      const [x,y]=project(points[i]/100,points[i+1]/100)
      ctx.fillRect(x,y,2*zoom,2*zoom)
    }
    if(fields.longitude.value && fields.latitude.value) {
      const [x,y]=project(+fields.longitude.value,+fields.latitude.value)
      ctx.beginPath();ctx.arc(x,y,7,0,2*Math.PI);ctx.fillStyle='#ffd68b';ctx.fill()
    }
  }
  function locate(e) {
    const bounds=canvas.getBoundingClientRect()
    const lon=wrap(centerX+((e.clientX-bounds.left)/bounds.width-.5)*360/zoom)
    const lat=Math.max(-90,Math.min(90,centerY+(.5-(e.clientY-bounds.top)/bounds.height)*180/zoom))
    fields.longitude.value=lon.toFixed(5)
    fields.latitude.value=lat.toFixed(5)
    dirty=true
    draw()
  }
  canvas.onpointerdown=e=>{canvas.setPointerCapture(e.pointerId);locate(e)}
  canvas.onpointermove=e=>{if(canvas.hasPointerCapture(e.pointerId))locate(e)}
  function scale(factor) {
    zoom=Math.max(1,Math.min(64,zoom*factor))
    centerX=zoom===1 ? 0 : +fields.longitude.value
    centerY=zoom===1 ? 0 : +fields.latitude.value
    draw()
  }
  $('#closer').onclick=()=>scale(2)
  $('#farther').onclick=()=>scale(.5)
  fields.longitude.oninput=fields.latitude.oninput=draw
  for(const id of [...new Set(regions.flat())].filter(Boolean).sort()) $('#regions').append(new Option(id,id))
  draw()
}

form.oninput=e=>{if (!e.target.closest('#region-picker')) dirty=true}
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
  $('#status').textContent='正在保存…'
  try {
    const meta=Object.fromEntries(new FormData(form))
    meta.latitude=Number(meta.latitude)
    meta.longitude=Number(meta.longitude)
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
    $('#status').textContent='保存失败：'+error.message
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
    for(const [key,value] of Object.entries(data.meta)) if(fields[key])fields[key].value=value
    blocks.push(...data.content.blocks)
    revision=data.revision
    $('#editor-mode').textContent='编辑日记'
  } else {
    fields.date.value=new Date().toLocaleDateString('sv-SE')
    blocks.push({type:'paragraph',text:''})
  }
  drawBlocks()
  const land=await (await fetch('/globe/land.json')).json()
  setupRegionPicker(land)
  setupMap(land)
  form.inert=false
}
init().catch(error=>{$('#status').textContent=error.message})
