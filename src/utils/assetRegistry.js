import assets from '../data/assets.json'
import sources from '../data/sources.json'

const localFiles = import.meta.glob('../assets/images/**/*.{png,jpg,jpeg,webp,avif,gif,svg}', {
  eager: true, query: '?url', import: 'default',
})

function normalizeLocalPath(localPath = '') {
  return localPath
    .replaceAll('\\', '/')
    .replace(/^\.\//, '')
    .replace(/^\/?src\/assets\//, '')
    .replace(/^\/?assets\//, '')
}

export function resolveAssetSource(asset) {
  if (!asset?.localPath) return ''
  const normalizedPath = normalizeLocalPath(asset.localPath)
  return localFiles[`../assets/${normalizedPath}`] ?? ''
}

export function getAssetById(id) {
  return assets.find((asset) => asset.id === id) ?? null
}

export function getAssetsByIds(ids = []) {
  return ids.map(getAssetById).filter(Boolean)
}

export function findAssetSourceRecord(asset) {
  return sources.find(source => source.id === asset?.id) ?? null
}
