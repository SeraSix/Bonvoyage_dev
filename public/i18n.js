const english = {
  '邮箱验证码':'Email verification code','验证邮箱':'Verify email','请输入邮箱收到的验证码':'Enter the code sent to your email.',
  '旅行护照':'Travel passport','旅行印章':'Travel stamps',
  '新建第一篇日记，收集第一枚印章。':'Write your first journal to collect a stamp.',
  '创建账号':'Create account','返回登录':'Back to sign in','注册':'Sign up',
  '请查收确认邮件，点击邮件中的链接完成注册。':'Check your inbox and follow the confirmation link.',
  '网站暂未开放注册，请联系管理员。':'Registration is closed. Contact the administrator.',
  '密码不符合要求，请使用更长、更复杂的密码。':'Choose a longer, stronger password.',
  '请先通过确认邮件验证邮箱。':'Confirm your email before signing in.',
  '确认邮件发送过于频繁，请稍后再试。':'Too many confirmation emails. Try again later.',
  '此邮箱无法接收确认邮件，请联系管理员配置邮件服务。':'Email delivery is restricted. Contact the administrator.',
  '注册失败，请检查邮箱、密码或联系管理员查看认证日志。':'Sign-up failed. Check your email and password, or ask the administrator to check the auth logs.',
  '登录':'Sign in','退出登录':'Sign out','邮箱':'Email','密码':'Password','请先登录':'Please sign in',
  '登录失败，请检查邮箱、密码和网络':'Check your email, password and connection.',
  '退出失败，请重试':'Sign-out failed. Try again.','日记不可访问':'Journal unavailable.',
  '媒体加载失败':'Media unavailable.','日记加载失败，请检查数据库配置':'Could not load journals. Check the database configuration.',
  '我的足迹':'My Footprints','足迹地球仪':'Travel Globe','个人旅行档案':'Personal travel archive',
  '拨动地球，重访旅途中的每一站。':'Spin the globe to revisit each stop along the way.',
  '旅行日记':'Journals','点亮地区':'Regions visited','日记索引':'Journal index',
  '交互地球仪':'Interactive globe','足迹地点':'Journal locations','陆地点阵':'Land points',
  '地球仪视图':'Globe view','缩小地球仪':'Zoom out','放大地球仪':'Zoom in','缩小':'Zoom out','放大':'Zoom in',
  '复位地球仪':'Reset globe','地球仪在线':'Globe online','拖动旋转':'Drag to rotate','滚轮或双指缩放':'Scroll or pinch to zoom',
  '点击光点阅读':'Select a pin to read','＋ 新建日记':'+ New journal','地球仪加载失败，请刷新重试。':'Could not load the globe. Refresh to retry.',
  '← 返回地球仪':'← Back to globe','新建日记':'New journal','编辑日记':'Edit journal','标题':'Title','日记标题':'Journal title',
  '日记编辑器 · BonVoyage':'Journal editor · BonVoyage','我的足迹 · Travel Globe':'My Footprints · Travel Globe',
  '日期与旅行地点':'Date and location','旅行信息':'Trip details','旅行日期':'Travel date','国家':'Country','印章设计':'Stamp design',
  '图案':'Shape','墨色':'Color','边框':'Border','旅行地':'Destination',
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
  if (heading) document.title=heading.textContent+' · BonVoyage'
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
