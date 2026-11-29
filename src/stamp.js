import { stampMotifs } from './stamp-motifs.js'
import { stampColors, stampBorders } from './stamp-styles.js'

const legacyIds = ['mountains', 'sailboat', 'colonnade']
const inks = ['#346971','#83527a','#98523f','#466b50','#595a8a','#846230']
function placeHash(regionId, placeName) {
  let hash = 0
  for (const char of regionId || placeName) hash = (hash * 31 + char.charCodeAt(0)) >>> 0
  return hash
}

export function resolveStamp({ regionId, placeName = '', stampMotifId, stampColorId, stampBorderId }) {
  const hash = placeHash(regionId, placeName)
  const legacyId = legacyIds[Math.floor(hash / 3) % legacyIds.length]
  const motif = stampMotifs.find(item => item.id === stampMotifId) ?? stampMotifs.find(item => item.id === legacyId)
  const color = stampColors.find(item => item.id === stampColorId)
  const border = stampBorders.find(item => item.id === stampBorderId) ?? stampBorders[hash % stampBorders.length]
  return { motif, ink: color?.hex ?? inks[hash % inks.length], border }
}

export function motifIcon(motif) {
  const svg = document.createElementNS('http://www.w3.org/2000/svg','svg')
  svg.setAttribute('viewBox','0 0 40 30')
  svg.setAttribute('aria-hidden','true')
  svg.classList.add('stamp-motif')
  const path = document.createElementNS(svg.namespaceURI,'path')
  path.setAttribute('d', motif.path)
  svg.append(path)
  return svg
}

export function makeStamp(meta, displayName = meta.placeName) {
  const { motif, ink, border } = resolveStamp(meta)
  const stamp = document.createElement('span')
  stamp.className = 'stamp ' + border.className
  stamp.style.setProperty('--ink', ink)
  stamp.setAttribute('aria-hidden','true')
  const svg = motifIcon(motif)
  const name = document.createElement('b')
  name.textContent = displayName.split(/\s*[·/]\s*/).at(-1)
  const code = document.createElement('small')
  code.textContent = /^[A-Z]{2}(-[A-Z0-9]+)?$/.test(meta.regionId) ? meta.regionId : 'BONVOYAGE'
  stamp.append(svg,name,code)
  return stamp
}
