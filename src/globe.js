import * as T from 'three'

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
  const {points,regions} = land || await loadLand()
  const renderer = new T.WebGLRenderer({alpha:true,antialias:true})
  renderer.setPixelRatio(Math.min(devicePixelRatio,2))
  host.append(renderer.domElement)
  const scene = new T.Scene(), camera = new T.OrthographicCamera(-2,2,2,-2,.1,20)
  camera.position.set(0,1.15,6)
  camera.lookAt(0,-.2,0)
  scene.add(new T.HemisphereLight(0xc8ddff,0x263248,2))
  for (const [x,y,z,power] of [[-3,5,4,3],[3,1,-2,4]]) {
    const light = new T.DirectionalLight(0xb0caff,power)
    light.position.set(x,y,z); scene.add(light)
  }
  const axis = new T.Group(), earth = new T.Group()
  axis.rotation.z=-.29; axis.position.y=.17; scene.add(axis); axis.add(earth)
  function mesh(parent,geometry,material) {
    const object = new T.Mesh(geometry,material); parent.add(object); return object
  }
  const steel = new T.MeshStandardMaterial({color:0x344152,metalness:.67,roughness:.38})
  const trim = new T.MeshStandardMaterial({color:0x677585,metalness:.62,roughness:.31})
  mesh(earth,new T.SphereGeometry(.999,96,64),new T.ShaderMaterial({
    vertexShader:'varying vec3 n; void main(){n=normalMatrix*normal; gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}',
    fragmentShader:'varying vec3 n; void main(){float r=pow(1.-max(normalize(n).z,0.),3.); gl_FragColor=vec4(vec3(.016,.041,.080)+r*vec3(.032,.14,.29),1.);}'
  }))
  // The mask uses the same ordered region pairs as land.json. Red stores the
  // one-based country index; green and blue store the one-based pair index.
  const countryCodes = [...new Set(regions.map(pair=>pair[0]))]
  let selection
  if (maskUrl) {
    const mask = await new T.TextureLoader().loadAsync(maskUrl)
    mask.minFilter = mask.magFilter = T.NearestFilter
    mask.generateMipmaps = false
    const material = new T.ShaderMaterial({
      uniforms:{mask:{value:mask}, country:{value:0}, subdivision:{value:0}},
      vertexShader:`varying vec3 localPosition;
        void main(){localPosition=position;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.0);}`,
      fragmentShader:`uniform sampler2D mask;
        uniform float country, subdivision;
        varying vec3 localPosition;
        void main(){
          vec3 p=normalize(localPosition);
          vec2 uv=vec2(atan(p.x,p.z)/6.28318530718,asin(clamp(p.y,-1.0,1.0))/3.14159265359)+0.5;
          vec3 id=floor(texture2D(mask,uv).rgb*255.0+0.5);
          if(id.r!=country || (subdivision>0.0 && id.g*256.0+id.b!=subdivision)) discard;
          gl_FragColor=vec4(1.0,0.71,0.28,1.0);
        }`
    })
    selection = mesh(earth,new T.SphereGeometry(1.0005,96,64),material)
    // Composite the continuous fill over the decorative land samples.
    selection.renderOrder=2
    selection.visible=false
  }
  function highlightRegion(id) {
    if (!selection)return false
    const i=regions.findIndex(pair=>pair.includes(id))
    selection.visible=Boolean(id) && i>=0
    if (selection.visible) {
      const cc=regions[i][0], whole=id===cc
      selection.material.uniforms.country.value=countryCodes.indexOf(cc)+1
      selection.material.uniforms.subdivision.value=whole ? 0 : i+1
      let x=0,z=0
      for(let j=0;j<points.length;j+=3) {
        if(!regions[points[j+2]].includes(id))continue
        const p=position(points[j+1]/100,points[j]/100)
        x+=p.x;z+=p.z
      }
      if(x || z) earth.rotation.y=-Math.atan2(x,z)
    }
    render()
    return selection.visible
  }
  const visited = new Set(entries.map(e=>e.regionId)), xyz=[], colors=[]
  const blue = new T.Color(), gold = new T.Color('#edc486')
  for(let i=0;i<points.length;i+=3) {
    const lon=points[i]/100, lat=points[i+1]/100
    position(lat,lon,1.002).toArray(xyz,xyz.length)
    const color = regions[points[i+2]].some(id=>visited.has(id)) ? gold : blue.setHSL(.593+.012*Math.cos(lat*rad),.87,.45+.13*Math.cos((lon-90)*rad))
    color.toArray(colors,colors.length)
  }
  const geometry=new T.BufferGeometry()
  geometry.setAttribute('position',new T.Float32BufferAttribute(xyz,3))
  geometry.setAttribute('color',new T.Float32BufferAttribute(colors,3))
  const dots=new T.PointsMaterial({vertexColors:true,size:2,sizeAttenuation:false,depthWrite:!selection})
  dots.onBeforeCompile = shader => {
    shader.vertexShader = shader.vertexShader.replace('#include <color_vertex>', `#include <color_vertex>
      vec3 outward = normalize(normalMatrix * position);
      float light = max(dot(outward, normalize(vec3(-0.38, 0.58, 1.0))), 0.0);
      vColor *= 0.17 + light * 0.96;`)
  }
  earth.add(new T.Points(geometry,dots))
  mesh(earth,new T.SphereGeometry(1.035,96,64),new T.ShaderMaterial({
    side:T.BackSide,transparent:true,depthWrite:false,blending:T.AdditiveBlending,
    vertexShader:'varying vec3 n;void main(){n=normalMatrix*normal;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}',
    fragmentShader:'varying vec3 n;void main(){float glow=smoothstep(0.,.26,abs(normalize(n).z));gl_FragColor=vec4(.09,.32,.88,.36*glow*glow);}'
  }))
  function line(vertices,parent,color,opacity) {
    parent.add(new T.Line(new T.BufferGeometry().setFromPoints(vertices),new T.LineBasicMaterial({color,transparent:true,opacity})))
  }
  for(let lat=-75;lat<=75;lat+=15) line(Array.from({length:361},(_,i)=>position(lat,i,1.001)),earth,0x47658d,.22)
  for(let lon=0;lon<360;lon+=15) line(Array.from({length:181},(_,i)=>position(i-90,lon,1.001)),earth,0x47658d,.22)
  // The meridian cradle and the axle share the tilt but stay outside the spinning group.
  const arc=new T.Shape()
  arc.absarc(0,0,1.13,Math.PI/2,1.5*Math.PI,false)
  arc.absarc(0,0,1.083,1.5*Math.PI,Math.PI/2,true); arc.closePath()
  mesh(axis,new T.ExtrudeGeometry(arc,{depth:.051,bevelThickness:.006,bevelSize:.006,bevelSegments:2,curveSegments:80}),steel)
  for(let sign of [-1,1]) {
    mesh(axis,new T.CylinderGeometry(.025,.025,.15,24),trim).position.y=sign*1.065
    mesh(axis,new T.SphereGeometry(.036,20,16),trim).position.y=sign*1.15
  }
  const profile=[[0,-1.43],[.45,-1.43],[.48,-1.41],[.48,-1.385],[.46,-1.364],[.39,-1.354],[.35,-1.325],[.25,-1.31],[.18,-1.28],[.103,-1.21],[.072,-1.12],[.068,-.90],[0,-.90]]
  mesh(scene,new T.LatheGeometry(profile.map(([x,y])=>new T.Vector2(x,y)),96),steel).position.x=-.30
  const glowCanvas=document.createElement('canvas')
  glowCanvas.width=glowCanvas.height=64
  const ctx=glowCanvas.getContext('2d'), gradient=ctx.createRadialGradient(32,32,0,32,32,32)
  gradient.addColorStop(0,'rgba(255,218,148,.8)')
  gradient.addColorStop(.28,'rgba(255,185,76,.32)')
  gradient.addColorStop(1,'rgba(255,178,56,0)')
  ctx.fillStyle=gradient;ctx.fillRect(0,0,64,64)
  const haloMaterial=new T.SpriteMaterial({map:new T.CanvasTexture(glowCanvas),depthWrite:false,blending:T.AdditiveBlending})
  const pins=entries.map(entry=>{
    const anchor=mesh(earth,new T.SphereGeometry(.012,12,8),new T.MeshBasicMaterial({color:0xffde98}))
    anchor.position.copy(position(entry.latitude,entry.longitude,1.01))
    const halo=new T.Sprite(haloMaterial)
    halo.scale.set(.12,.12,1);anchor.add(halo)
    const label=document.createElement('button'), stem=document.createElement('span')
    label.className='pin'; stem.className='leader'; label.textContent=entry.placeName.split(/\s*·\s*/)[0]
    label.title=entry.title; host.append(stem,label)
    label.onclick=e=>{if(e.detail===0) select(entry)}
    return {anchor,label,stem,entry}
  }).sort((a,b)=>b.entry.latitude-a.entry.latitude)
  let suppress=false, down=null
  function setZoom(value) {
    camera.zoom=T.MathUtils.clamp(value,0.65,3)
    camera.updateProjectionMatrix()
    render()
  }
  const reset=()=>{ earth.rotation.y=-107*rad; setZoom(1) }
  function render() {
    const w=host.clientWidth,h=host.clientHeight
    if (!w || !h) return
    scene.updateMatrixWorld(true); camera.updateMatrixWorld()
    renderer.render(scene,camera)
    const occupied=[]
    for(const pin of pins) {
      const p=pin.anchor.getWorldPosition(new T.Vector3())
      const visible=p.clone().sub(axis.position).dot(camera.getWorldDirection(new T.Vector3()))<-.035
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
    const height=Math.max(3.02,2.74*h/w)
    camera.top=height/2; camera.bottom=-height/2; camera.right=height*w/h/2; camera.left=-camera.right
    camera.updateProjectionMatrix();renderer.setSize(w,h,false);dots.size=Math.max(.85,Math.min(2.2,w/410));render()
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
    if(e.button!==0)return
    pointers.set(e.pointerId,{x:e.clientX,y:e.clientY})
    e.target.setPointerCapture(e.pointerId)
    if(pointers.size===1) {
      suppress=false; down={x:e.clientX,y:e.clientY,angle:earth.rotation.y}
    } else {
      suppress=true; down=null
      if(pointers.size===2) pinch={distance:distance(),zoom:camera.zoom}
    }
  }
  host.onpointermove=e=>{
    if(!pointers.has(e.pointerId))return
    pointers.set(e.pointerId,{x:e.clientX,y:e.clientY})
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
  return {reset,highlightRegion,zoomIn:()=>setZoom(camera.zoom*1.25),zoomOut:()=>setZoom(camera.zoom/1.25)}
}
