import { createClient } from '@supabase/supabase-js'

export const cloud = createClient(
  'https://qfhjtxehcihycjbbfsvk.supabase.co',
  'sb_publishable_k0ayXH9UfIbQaMeoaosjnA_ct4-itQM'
)
export const media = cloud.storage.from('journal-media')
export const journalUrl = id => import.meta.env.BASE_URL+'journal/?id='+encodeURIComponent(id)

export async function requireUser() {
  const { data:{ session } } = await cloud.auth.getSession()
  if (!session) {
    location.replace(import.meta.env.BASE_URL+'login/')
    throw Error('请先登录')
  }
  const reset = () => {
    document.body.replaceChildren()
    location.replace(import.meta.env.BASE_URL+'login/')
  }
  cloud.auth.onAuthStateChange((event,current)=>{
    if (!current || current.user.id !== session.user.id) reset()
  })
  window.addEventListener('pageshow',event=>{if(event.persisted) location.reload()})
  return session.user
}

export async function getJournal(id) {
  const {data,error}=await cloud.from('journals').select('meta,blocks,revision').eq('id',id).single()
  if(error)throw Error('日记不可访问')
  return data
}

export async function downloadMedia(path) {
  const {data,error}=await media.download(path)
  if(error)throw Error('媒体加载失败')
  return URL.createObjectURL(data)
}
