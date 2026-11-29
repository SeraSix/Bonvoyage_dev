import * as T from 'three'
import { resolveStamp } from './stamp.js'
import { displayPlaceName } from './place-name.js'

const rad = Math.PI / 180
function position(lat, lon, radius=1) {
  const c = Math.cos(lat*rad)
  return new T.Vector3(radius*c*Math.sin(lon*rad), radius*Math.sin(lat*rad), radius*c*Math.cos(lon*rad))
}
export async function loadLand() {
  const response = await fetch('./globe/land.json')
  if (!response.ok) throw Error('缺少地图点阵')
  return response.json()
}
export async function createGlobe(host, entries, select, land, maskUrl) {
  const {regions} = land || await loadLand()
  const renderer = new T.WebGLRenderer({alpha:true,antialias:true})
  renderer.setPixelRatio(Math.min(devicePixelRatio,2))
  host.append(renderer.domElement)
  const scene = new T.Scene(), camera = new T.OrthographicCamera(-2,2,2,-2,.1,20)
  camera.position.set(0,1.3,6)
  camera.lookAt(0,0,0)
  const earth = new T.Group()
  scene.add(earth)
  const mask = await new T.TextureLoader().loadAsync(maskUrl || import.meta.env.BASE_URL+'globe/region-mask.png')
  mask.minFilter = mask.magFilter = T.NearestFilter
  mask.generateMipmaps = false
  // Low/high bytes of the mask's region index address a 256 by 256 lookup.
  // The home page supplies journals newest first. Prefer a subdivision's own ink.
  const inks = new Map()
  for (const entry of entries) {
    if (!inks.has(entry.regionId)) inks.set(entry.regionId, resolveStamp(entry).ink)
  }
  const pixels = new Uint8Array(256 * 256 * 4)
  regions.forEach(([country, subdivision], i) => {
    const ink = inks.get(subdivision) ?? inks.get(country)
    if (!ink) return
    const rgb = parseInt(ink.slice(1), 16)
    pixels.set([rgb >>> 16, (rgb >>> 8) & 255, rgb & 255, 255], (i + 1) * 4)
  })
  const visits = new T.DataTexture(pixels,256,256,T.RGBAFormat)
  visits.needsUpdate = true
  const countries = [...new Set(regions.map(pair=>pair[0]))]
  const uniforms = {mask:{value:mask}, visits:{value:visits}, country:{value:-1}, subdivision:{value:-1},
    highlightInk:{value:new T.Color(.65,.55,.85)}}
  const material = new T.ShaderMaterial({
    uniforms,
    vertexShader:`varying vec3 localPosition, normalView;
      void main(){localPosition=position; normalView=normalMatrix*normal;
        gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.0);}`,
    fragmentShader:`uniform sampler2D mask, visits;
      uniform float country, subdivision;
      uniform vec3 highlightInk;
      varying vec3 localPosition, normalView;
      void main(){
        vec3 p=normalize(localPosition);
        vec2 uv=vec2(atan(p.x,p.z)/6.28318530718,asin(clamp(p.y,-1.0,1.0))/3.14159265359)+0.5;
        vec3 id=floor(texture2D(mask,uv).rgb*255.0+0.5);
        vec4 visit=texture2D(visits,(id.bg+0.5)/256.0);
        bool selected=id.r==country || id.g*256.0+id.b==subdivision;
        vec3 color=id.r==0.0 ? vec3(.98,.976,.95) :
          selected ? highlightInk : visit.a>0.5 ? visit.rgb : vec3(.83,.83,.81);
        float edge=pow(1.0-max(normalize(normalView).z,0.0),2.0);
        gl_FragColor=vec4(color*(1.0-.13*edge),1.0);
      }`
  })
  earth.add(new T.Mesh(new T.SphereGeometry(1,96,64),material))
  function setHighlightInk(hex) {
    // This shader writes display RGB directly, so keep the stamp's channel values.
    uniforms.highlightInk.value.setHex(parseInt(hex.slice(1),16), T.LinearSRGBColorSpace)
    render()
  }
  function highlightRegion(id,longitude) {
    const index = id ? regions.findIndex(pair=>pair.includes(id)) : -1
    const whole = index>=0 && regions[index][0]===id
    uniforms.country.value = whole ? countries.indexOf(id)+1 : -1
    uniforms.subdivision.value = index>=0 && !whole ? index+1 : -1
    if(index>=0 && Number.isFinite(longitude))earth.rotation.y=-longitude*rad
    render()
    return index>=0
  }
  const pinShape=new T.SphereGeometry(.014,12,8)
  const pins=entries.map(entry=>{
    const ink=resolveStamp(entry).ink
    const pinInk=new T.MeshBasicMaterial({color:new T.Color(ink).multiplyScalar(.55)})
    const anchor=new T.Mesh(pinShape,pinInk)
    earth.add(anchor)
    anchor.position.copy(position(entry.latitude,entry.longitude,1.012))
    const label=document.createElement('button'), stem=document.createElement('span')
    stem.style.backgroundColor=ink
    label.className='pin'; stem.className='leader'
    label.title=entry.title; host.append(stem,label)
    label.onclick=e=>{if(e.detail===0) select(entry)}
    return {anchor,label,stem,entry}
  }).sort((a,b)=>b.entry.latitude-a.entry.latitude)
  if (pins.length) {
    const refreshLabels = () => {
      for (const { label, entry } of pins) label.textContent = displayPlaceName(entry).split(/\s*·\s*/)[0]
    }
    refreshLabels()
    document.addEventListener('ui-language',refreshLabels)
  }
  let suppress=false, down=null
  function setZoom(value) {
    camera.zoom=T.MathUtils.clamp(value,0.65,3)
    camera.updateProjectionMatrix()
    render()
  }
  const reset=()=>{
    camera.position.set(0,1.3,6)
    earth.rotation.y=-107*rad
    setZoom(1)
  }
  function render() {
    const w=host.clientWidth,h=host.clientHeight
    if (!w || !h) return
    scene.updateMatrixWorld(true); camera.updateMatrixWorld()
    renderer.render(scene,camera)
    const occupied=[]
    for(const pin of pins) {
      const p=pin.anchor.getWorldPosition(new T.Vector3())
      const visible=p.dot(camera.getWorldDirection(new T.Vector3()))<-.035
      pin.label.hidden=pin.stem.hidden=!visible
      if(!visible) {pin.screen=null;continue}
      p.project(camera)
      const x=(p.x+1)*w/2,y=(1-p.y)*h/2
      pin.screen=[x,y]
      let dy=-11
      while(occupied.some(([ox,oy])=>Math.abs(ox-x)<75 && Math.abs(oy-y-dy)<25)) dy+=26
      occupied.push([x,y+dy])
      pin.label.style.left=x+28+'px';pin.label.style.top=y+dy+'px'
      Object.assign(pin.stem.style,{left:x+'px',top:y+'px',width:Math.hypot(28,dy)+'px',transform:'rotate('+Math.atan2(dy,28)+'rad)'})
    }
  }
  const resize=()=>{const w=host.clientWidth,h=host.clientHeight
    if(!w || !h)return
    const height=Math.max(2.26,2.30*h/w)
    camera.top=height/2; camera.bottom=-height/2; camera.right=height*w/h/2; camera.left=-camera.right
    camera.updateProjectionMatrix();renderer.setSize(w,h,false);render()
  }
  const pointers=new Map()
  let pinch=null
  function distance() {
    const [a,b]=pointers.values()
    return Math.max(1,Math.hypot(a.x-b.x,a.y-b.y))
  }
  host.addEventListener('wheel', e=>{
    e.preventDefault()
    const unit=e.deltaMode===1 ? 16 : e.deltaMode===2 ? host.clientHeight : 1
    setZoom(camera.zoom*Math.exp(-e.deltaY*unit*.0016))
  },{passive:false})
  host.onpointerdown=e=>{
    const pan = e.pointerType === 'mouse' && e.button === 1
    if(e.button!==0 && !pan)return
    if(pan)e.preventDefault()
    pointers.set(e.pointerId,{x:e.clientX,y:e.clientY})
    e.target.setPointerCapture(e.pointerId)
    if(pointers.size===1) {
      suppress=pan; down={x:e.clientX,y:e.clientY,angle:earth.rotation.y,pan}
    } else {
      suppress=true; down=null
      if(pointers.size===2) pinch={distance:distance(),zoom:camera.zoom}
    }
  }
  host.onpointermove=e=>{
    const previous = pointers.get(e.pointerId)
    if(!previous)return
    pointers.set(e.pointerId,{x:e.clientX,y:e.clientY})
    if(down?.pan) {
      const unitsPerPixel = (camera.top-camera.bottom) / (camera.zoom*host.clientHeight)
      camera.translateX((previous.x-e.clientX)*unitsPerPixel)
      camera.translateY((e.clientY-previous.y)*unitsPerPixel)
      render()
      return
    }
    if(pinch && pointers.size===2) {
      setZoom(pinch.zoom*distance()/pinch.distance)
      return
    }
    if(!down)return
    const dx=e.clientX-down.x
    if(Math.hypot(dx,e.clientY-down.y)>4) {suppress=true;host.setPointerCapture(e.pointerId)}
    if(suppress){earth.rotation.y=down.angle+dx*.009;render()}
  }
  function release(e) {
    if(!pointers.delete(e.pointerId))return
    pinch=pointers.size===2 ? {distance:distance(),zoom:camera.zoom} : null
  }
  host.onpointerup=e=>{
    if(!pointers.has(e.pointerId))return
    release(e)
    if(!down)return
    down=null
    if(suppress)return
    const tapped=pins.find(pin=>pin.label===e.target)
    if(tapped){select(tapped.entry);return}
    const rect=host.getBoundingClientRect(), x=e.clientX-rect.left,y=e.clientY-rect.top
    const near=pins.filter(p=>p.screen).map(p=>[Math.hypot(x-p.screen[0],y-p.screen[1]),p]).sort((a,b)=>a[0]-b[0])[0]
    if(near && near[0]<9)select(near[1].entry)
  }
  host.onpointercancel=e=>{release(e);suppress=true;down=null}
  reset();resize();new ResizeObserver(resize).observe(host)
  return {reset,highlightRegion,setHighlightInk,zoomIn:()=>setZoom(camera.zoom*1.25),zoomOut:()=>setZoom(camera.zoom/1.25)}
}
