import { requireUser,getJournal,downloadMedia } from '../src/cloud.js'
import { label } from '../public/i18n.js'
import { makeStamp } from '../src/stamp.js'
async function read() {
  await requireUser()
  const id=new URLSearchParams(location.search).get('id')
  const {meta,blocks}=await getJournal(id)
  const article=document.querySelector('article')
  function append(tag,text,parent=article) {
    const node=document.createElement(tag)
    if(text)node.textContent=text
    parent.append(node)
    return node
  }
  append('p',meta.date+' / '+meta.placeName).className='meta'
  article.append(makeStamp(meta))
  append('h1',meta.title)
  document.title=meta.title+' · BonVoyage'
  const edit=document.querySelector('#edit')
  edit.href=import.meta.env.BASE_URL+'editor/?journal='+encodeURIComponent(id)
  edit.hidden=false
  for(const block of blocks) {
    if(block.type==='paragraph' || block.type==='heading') {
      append(block.type==='paragraph'?'p':'h2',block.text).style.whiteSpace='pre-wrap'
    } else if(['image','video'].includes(block.type)) {
      const figure=append('figure')
      const node=append(block.type==='image'?'img':'video','',figure)
      node.controls=true
      node.alt=block.alt || ''
      node.src=await downloadMedia(block.src)
      append('figcaption',block.caption,figure)
    }
  }
}
read().catch(e=>label(document.querySelector('[role=status]'),e.message))
