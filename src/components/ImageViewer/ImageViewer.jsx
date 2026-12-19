import { useEffect, useLayoutEffect, useRef, useState } from 'react'
import { createPortal } from 'react-dom'
import { findAssetSourceRecord, getAssetsByIds, resolveAssetSource } from '../../utils/assetRegistry'
import { followLink } from '../../utils/navigation'
import PhotoStage from './PhotoStage'
import './viewer.css'

export function PhotoDialog({ items, index, onSelect, onClose, guided = false }) {
  const ref = useRef(null)
  const [fullscreen, setFullscreen] = useState(false)
  const [zoom, setZoom] = useState(0)
  const { asset, guide, destination, title, action } = items[index]
  const source = findAssetSourceRecord(asset)
  const url = resolveAssetSource(asset)

  useLayoutEffect(() => {
    const dialog = ref.current
    dialog.showModal()
    return () => dialog.close()
  }, [])

  useEffect(() => {
    const update = () => setFullscreen(Boolean(document.fullscreenElement))
    document.addEventListener('fullscreenchange', update)
    return () => document.removeEventListener('fullscreenchange', update)
  }, [])

  useLayoutEffect(() => {
    ref.current.scrollTop = 0
    setZoom(0)
  }, [asset])

  async function toggleFullscreen() {
    try {
      if (document.fullscreenElement) await document.exitFullscreen()
      else await ref.current.querySelector('.lightbox-stage').requestFullscreen()
    } catch {
      // The image, zoom and panning controls stay available in the dialog.
    }
  }

  function move(direction) {
    if (items.length < 2) return
    onSelect((index + items.length + direction) % items.length)
  }

  function keys(e) {
    if (e.altKey || e.ctrlKey || e.metaKey || e.shiftKey) return
    if (e.key !== 'ArrowLeft' && e.key !== 'ArrowRight') return
    if (zoom && e.target.classList.contains('photo-window')) return
    e.preventDefault()
    move(e.key === 'ArrowLeft' ? -1 : 1)
  }

  return createPortal(
    <dialog className="image-lightbox" aria-label={guided ? '八站导览' : asset.name} ref={ref}
      onKeyDown={keys} onCancel={e => { e.preventDefault(); onClose() }}>
      <header className="lightbox-toolbar">
        <span>{guided ? '八站导览' : '影像资料'} · 中国航天发展史</span>
        {items.length > 1 && (
          <div className="photo-pager" aria-label={guided ? '导览顺序' : '翻看展图'}>
            <button type="button" onClick={() => move(-1)}>← {guided ? '上一站' : '上一张'}</button>
            <span>{index + 1} / {items.length}</span>
            <button type="button" onClick={() => move(1)}>{guided ? '下一站' : '下一张'} →</button>
          </div>
        )}
        <button type="button" onClick={onClose} aria-label={guided ? '关闭导览' : '关闭图片'}>关闭 ×</button>
      </header>
      <PhotoStage asset={asset} url={url} zoom={zoom} onZoom={setZoom}
        fullscreen={fullscreen} toggleFullscreen={toggleFullscreen} />
      <aside className="lightbox-meta" key={asset.id}>
        <span>{guided ? '第 ' + (index + 1) + ' 站　·　' : ''}{asset.exhibitType}</span>
        <h2 aria-live="polite">{title || asset.name}</h2>
        {guide && <p className="photo-guide">{guide}</p>}
        {destination && <a className="photo-visit" href={destination} onClick={e => followLink(e, 'tour')}>{action} ↗</a>}
        {guided && <h3>{asset.name}</h3>}
        <p>{asset.description}</p>
        <dl>
          {asset.historicalImportance && <div><dt>历史意义</dt><dd>{asset.historicalImportance}</dd></div>}
          {asset.technicalAchievement && <div><dt>技术成就</dt><dd>{asset.technicalAchievement}</dd></div>}
          <div><dt>来源</dt><dd>{asset.sourceName || source?.source_name || '馆藏档案'}</dd></div>
          {source?.attribution && <div><dt>作者署名</dt><dd>{source.attribution}</dd></div>}
          {asset.localPath.endsWith('.svg') && <div><dt>制图说明</dt><dd>本馆依据原图中文重绘，采用与原图相同的许可。</dd></div>}
          {asset.license && <div><dt>使用许可</dt><dd>{asset.license}</dd></div>}
        </dl>
        {source?.source_url && <a href={source.source_url} target="_blank" rel="noreferrer">访问原始来源 ↗</a>}
        {source?.licenseUrl && <a href={source.licenseUrl} target="_blank" rel="noreferrer">查看许可 ↗</a>}
      </aside>
    </dialog>, document.body,
  )
}

export default function ImageViewer({ asset, label, variant = 'main', caption }) {
  const url = resolveAssetSource(asset)
  const source = findAssetSourceRecord(asset)
  const [gallery, setGallery] = useState(null)
  const [index, setIndex] = useState(0)

  function openPhoto(event) {
    // Read the rendered exhibits in page order. A cover repeated in the story is one photo.
    const page = event.currentTarget.closest('main')
    const buttons = page?.querySelectorAll('[data-exhibit-id]') ?? []
    const ids = [...new Set(Array.from(buttons, button => button.dataset.exhibitId))]
    const items = getAssetsByIds(ids).map(photo => ({ asset: photo }))
    const current = items.findIndex(item => item.asset.id === asset.id)
    setIndex(Math.max(0, current))
    setGallery(current < 0 ? [{ asset }] : items)
  }
  const [failedUrl, setFailedUrl] = useState(null)
  const title = asset?.name || label || '数字航天展品'
  if (!url || failedUrl === url) return <p className="viewer-placeholder">{title} · 暂无可用影像</p>
  const inline = variant === 'exhibit'
  const cover = variant === 'cover'
  return (
    <figure className={inline ? 'asset-media' : 'image-viewer image-viewer--' + variant}>
      <button className="image-viewer-trigger" type="button" data-exhibit-id={asset.id} onClick={openPhoto} aria-label={'放大查看' + title}>
        <img src={url} width={asset.width} height={asset.height} alt={asset.description || title} onError={() => setFailedUrl(url)} />
        <span className="image-viewer-zoom">放大查看 ↗</span>
      </button>
      {cover || inline ? <figcaption>{caption || asset.description}</figcaption> : (
        <figcaption>
          <span>{asset.exhibitType || '历史档案'}</span>
          <strong>{title}</strong>
          <p>{asset.description}</p>
          <small>来源 · {asset.sourceName || source?.source_name || '馆藏档案'}</small>
        </figcaption>
      )}
      {gallery && <PhotoDialog items={gallery} index={index} onSelect={setIndex} onClose={() => setGallery(null)} />}
    </figure>
  )
}
