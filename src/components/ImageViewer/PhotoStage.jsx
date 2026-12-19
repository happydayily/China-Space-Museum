import { useLayoutEffect, useRef } from 'react'

const levels = [1, 1.5, 2, 3, 4, 6, 8]

export default function PhotoStage({ asset, url, zoom, onZoom, fullscreen, toggleFullscreen }) {
  const viewport = useRef(null)
  const image = useRef(null)
  const drag = useRef(null)
  const panorama = asset.width > 4 * asset.height

  useLayoutEffect(() => {
    const box = viewport.current
    const img = image.current
    const layout = () => {
      // Keep the point in the middle of the viewport stable as the scale changes.
      const x = (box.scrollLeft + box.clientWidth / 2) / box.scrollWidth
      const y = (box.scrollTop + box.clientHeight / 2) / box.scrollHeight
      const fit = Math.min(box.clientWidth / asset.width, box.clientHeight / asset.height)
      img.style.width = Math.round(asset.width * fit * levels[zoom]) + 'px'
      box.scrollLeft = (x || .5) * box.scrollWidth - box.clientWidth / 2
      box.scrollTop = (y || .5) * box.scrollHeight - box.clientHeight / 2
    }
    const observer = new ResizeObserver(layout)
    observer.observe(box)
    layout()
    return () => observer.disconnect()
  }, [asset, zoom])

  function beginDrag(e) {
    // Touch uses native scrolling, including its momentum and pinch accessibility.
    if (!zoom || e.pointerType === 'touch' || e.button !== 0) return
    const box = e.currentTarget
    drag.current = { left: e.clientX + box.scrollLeft, top: e.clientY + box.scrollTop }
    box.setPointerCapture(e.pointerId)
  }

  function pan(e) {
    if (!drag.current || !e.currentTarget.hasPointerCapture(e.pointerId)) return
    e.currentTarget.scrollLeft = drag.current.left - e.clientX
    e.currentTarget.scrollTop = drag.current.top - e.clientY
  }

  return (
    <div className="lightbox-stage">
      <div className="photo-window" ref={viewport} tabIndex={0} role="region" aria-label="展图，可双击缩放，放大后可拖动"
        data-panorama={panorama} data-zoomed={zoom > 0} onPointerDown={beginDrag} onPointerMove={pan}
        onLostPointerCapture={() => { drag.current = null }}
        onDoubleClick={() => onZoom(zoom ? 0 : panorama ? 4 : 2)}>
        <div className="photo-frame">
          <img key={url} ref={image} src={url} draggable={false} alt={asset.description || asset.name} />
        </div>
      </div>
      <div className="photo-controls">
        <button type="button" aria-label="缩小" disabled={!zoom} onClick={() => onZoom(zoom - 1)}>−</button>
        <output aria-label="相对适屏倍率">{levels[zoom]}×</output>
        <button type="button" aria-label="放大" disabled={zoom === levels.length - 1} onClick={() => onZoom(zoom + 1)}>＋</button>
        <button type="button" onClick={() => onZoom(panorama && !zoom ? 4 : 0)} disabled={!zoom && !panorama}>{panorama && !zoom ? '看细节' : '还原'}</button>
        {document.fullscreenEnabled && <button type="button" onClick={toggleFullscreen}>{fullscreen ? '退出全屏' : '全屏查看'}</button>}
      </div>
    </div>
  )
}
