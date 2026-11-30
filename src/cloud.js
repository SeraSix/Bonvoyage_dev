import cloudbase from '@cloudbase/js-sdk'

const app = cloudbase.init({
  env: import.meta.env.VITE_CLOUDBASE_ENV_ID,
  region: import.meta.env.VITE_CLOUDBASE_REGION,
  accessKey: import.meta.env.VITE_CLOUDBASE_PUBLISHABLE_KEY,
})
export const auth = app.auth
export const db = app.rdb()
export const media = app.storage.from('journal-media')
export const journalUrl = id => import.meta.env.BASE_URL+'journal/?id='+encodeURIComponent(id)

export async function requireUser() {
  const { data:{ session } } = await auth.getSession()
  if (!session) {
    location.replace(import.meta.env.BASE_URL+'login/')
    throw Error('请先登录')
  }
  const reset = () => {
    document.body.replaceChildren()
    location.replace(import.meta.env.BASE_URL+'login/')
  }
  auth.onAuthStateChange((event,current)=>{
    if (!current || current.user.id !== session.user.id) reset()
  })
  window.addEventListener('pageshow',event=>{if(event.persisted) location.reload()})
  return session.user
}

export async function getJournal(id) {
  const {data,error}=await db.from('journals').select('meta,blocks,revision').eq('id',id).single()
  if(error)throw Error('日记不可访问')
  return data
}

export async function downloadMedia(path) {
  const {data,error}=await media.download(path)
  if(error)throw Error('媒体加载失败')
  return URL.createObjectURL(data)
}
