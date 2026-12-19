import { useEffect, useRef, useState } from 'react'
import { createPortal } from 'react-dom'
import { findAssetSourceRecord, resolveAssetSource } from '../../utils/assetRegistry'

function PhotoDialog({ asset, source, url, onClose }) {
  const ref = useRef(null)
  const [fullscreen, setFullscreen] = useState(false)
  useEffect(() => {
    const dialog = ref.current
    const update = () => setFullscreen(Boolean(document.fullscreenElement))
    dialog.showModal()
    document.addEventListener('fullscreenchange', update)
    return () => {
      document.removeEventListener('fullscreenchange', update)
      dialog.close()
    }
  }, [])

  const toggleFullscreen = async () => {
    try {
      if (document.fullscreenElement) await document.exitFullscreen()
      else await ref.current.querySelector('.lightbox-stage').requestFullscreen()
    } catch {
      // The dialog remains usable when the browser disallows full screen.
    }
  }
  return createPortal(
    <dialog className="image-lightbox" aria-label={asset.name} ref={ref} onCancel={onClose}>
      <div className="lightbox-toolbar">
        <span>影像资料 · 中国航天发展史数字博物馆</span>
        <div>
          {document.fullscreenEnabled && <button type="button" onClick={toggleFullscreen}>全屏查看</button>}
          <button type="button" onClick={onClose} aria-label="关闭图片">关闭 ×</button>
        </div>
      </div>
      <div className="lightbox-stage">
        <img src={url} alt={asset.description || asset.name} />
        {fullscreen && <button type="button" onClick={toggleFullscreen}>退出全屏</button>}
      </div>
      <aside className="lightbox-meta">
        <span>{asset.exhibitType}</span>
        <h2>{asset.name}</h2>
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
  const [open, setOpen] = useState(false)
  const [failedUrl, setFailedUrl] = useState(null)
  const title = asset?.name || label || '数字航天展品'
  if (!url || failedUrl === url) return <p className="viewer-placeholder">{title} · 暂无可用影像</p>
  const inline = variant === 'exhibit'
  const cover = variant === 'cover'
  return (
    <figure className={inline ? 'asset-media' : 'image-viewer image-viewer--' + variant}>
      <button className="image-viewer-trigger" type="button" onClick={() => setOpen(true)} aria-label={'放大查看' + title}>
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
      {open && <PhotoDialog asset={asset} source={source} url={url} onClose={() => setOpen(false)} />}
    </figure>
  )
}
