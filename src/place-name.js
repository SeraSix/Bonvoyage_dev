import countries from '../data/regions/regions.json'
import { language } from '../public/i18n.js'

const paths = new Map()
for (const country of countries) {
  for (const region of country.regions) {
    paths.set(region.regionId, country.selectionLevel === 'country' ? [country] : [country, region])
  }
}

export function displayPlaceName({ regionId, placeName = '' }) {
  const path = paths.get(regionId)
  if (!path) return placeName

  const zh = path.map(part => part.nameZh || part.nameEn)
  const en = path.map(part => part.nameEn || part.nameZh)
  const zhPath = zh.join(' / '), enPath = en.join(' / ')
  // Older journals can name a specific sight within the catalog region.
  if (placeName && ![zhPath, enPath, zh.at(-1), en.at(-1)].includes(placeName)) return placeName
  return language === 'en' ? enPath : zhPath
}
