const english = {
  '我的足迹':'My Footprints','足迹地球仪':'Travel Globe','个人旅行档案':'Personal travel archive',
  '拨动地球，重访旅途中的每一站。':'Spin the globe to revisit each stop along the way.',
  '旅行日记':'Journals','点亮地区':'Regions visited','日记索引':'Journal index',
  '交互地球仪':'Interactive globe','足迹地点':'Journal locations','陆地点阵':'Land points',
  '地球仪视图':'Globe view','缩小地球仪':'Zoom out','放大地球仪':'Zoom in','缩小':'Zoom out','放大':'Zoom in',
  '复位地球仪':'Reset globe','地球仪在线':'Globe online','拖动旋转':'Drag to rotate','滚轮或双指缩放':'Scroll or pinch to zoom',
  '点击光点阅读':'Select a pin to read','＋ 新建日记':'+ New journal','地球仪加载失败，请刷新重试。':'Could not load the globe. Refresh to retry.',
  '← 返回地球仪':'← Back to globe','新建日记':'New journal','编辑日记':'Edit journal','标题':'Title','日记标题':'Journal title',
  '日记编辑器 · 我的足迹':'Journal editor · My Footprints','我的足迹 · Travel Globe':'My Footprints · Travel Globe',
  '日期与旅行地点':'Date and location','旅行信息':'Trip details','旅行日期':'Travel date','国家':'Country',
  '请选择国家':'Choose a country','省 / 州 / 一级行政区':'Province, state or region','请选择一级行政区':'Choose a province, state or region',
  '尚未选择区域':'No region selected','区域高亮预览，可拖动旋转':'Selected region on the globe. Drag to rotate.',
  '正文':'Journal body','添加内容块':'Add a block','＋ 图片':'+ Image','＋ 段落':'+ Paragraph','＋ 小标题':'+ Heading',
  '保存日记':'Save journal','小标题':'Heading','段落':'Paragraph','图片描述':'Image description','说明':'Caption',
  '移除内容块':'Remove block','拖动排序，或用上下方向键移动':'Drag to reorder, or use the up and down arrow keys',
  '移动内容块':'Move block','正在加载地球仪…':'Loading globe…','此区域暂无匹配边界':'No matching boundary available',
  '地球仪加载失败，请检查 WebGL 或刷新页面':'Could not load the globe. Check WebGL or refresh the page.',
  '保留原日记地点':'Original journal location','正在保存…':'Saving…','保存失败':'Save failed',
  '日记已更新，请重新载入':'The journal has changed. Reload it before saving.',
  '请选择 JPG、PNG、WebP 或 GIF 图片':'Choose a JPG, PNG, WebP or GIF image.',
  '每次保存上传总量上限为 32 MB':'Uploads may total up to 32 MB per save.',
  '缺少可编辑正文或媒体文件':'Editable content or media is missing.',
  '阅读页包含手写修改，请在文件中编辑':'This page contains custom HTML. Edit its file directly.',
  '无法完成操作，请刷新后重试':'Could not complete the operation. Refresh and try again.',
  '编辑器仅限本机':'The editor is available on this computer only.',
  '无效的媒体路径':'Invalid media path.','此正文版本无法编辑':'This content version cannot be edited.',
  '缺少正文':'Missing journal text.','含有未知内容块，已停止编辑':'This journal contains an unsupported block.',
  '无效的日记目录':'Invalid journal folder.','需要常规日记文件':'A regular journal file is required.',
  '媒体目录无效':'Invalid media directory.','无效的日记名称':'Invalid journal name.',
  '无效的保存来源':'Invalid save origin.','不支持此操作':'Unsupported operation.',
  'date 应为有效的 YYYY-MM-DD 日期':'Enter a valid date in YYYY-MM-DD format.'
}
const key = 'travel-globe.language'
export let language = 'zh'
try { if (localStorage.getItem(key)==='en') language='en' } catch {}
export const t = text => language==='en' ? english[text] ?? text : text
export function errorText(message) {
  if (language==='zh' || english[message]) return t(message)
  if (message.endsWith(' 应为非空文本')) return 'A value is required for '+message.split(' ')[0]+'.'
  if (message.endsWith(' 坐标无效')) return 'Invalid coordinate: '+message.split(' ')[0]+'.'
  return t('无法完成操作，请刷新后重试')
}

// Only explicitly marked interface elements are translated.
export function translate(root=document) {
  for (const [attribute,target] of [['data-ui','textContent'],['data-ui-title','title'],['data-ui-placeholder','placeholder'],['data-ui-label','aria-label']]) {
    for (const el of root.querySelectorAll('['+attribute+']')) {
      const value=t(el.getAttribute(attribute))
      if (target==='textContent') el.textContent=value
      else el.setAttribute(target,value)
    }
  }
}
export function label(el,key) {
  el.dataset.ui=key
  el.textContent=t(key)
}
function apply() {
  document.documentElement.lang=language==='en'?'en':'zh-CN'
  translate()
  const heading=document.querySelector('article h1')
  if (heading) document.title=heading.textContent+' · '+t('我的足迹')
  toggle.textContent=language==='en'?'中文':'English'
  toggle.lang=language==='en'?'zh-CN':'en'
  document.dispatchEvent(new Event('ui-language'))
}
const toggle=document.querySelector('[data-language-toggle]')
toggle.onclick=()=>{
  language=language==='en'?'zh':'en'
  try { localStorage.setItem(key,language) } catch {}
  apply()
}
apply()
