import { Component, lazy, Suspense, useEffect, useRef, useState } from 'react'
import earthMap from '../../assets/images/earth-viirs.jpg'

const Globe = lazy(() => import('./SpaceScene'))

// A GPU or chunk failure must never take the exhibition down with the scenery.
class SceneBoundary extends Component {
  state = { failed: false }
  static getDerivedStateFromError() { return { failed: true } }
  render() { return this.state.failed ? null : this.props.children }
}

function supportsGlobe() {
  if (navigator.connection?.saveData || !window.WebGL2RenderingContext) return false
  const context = document.createElement('canvas').getContext('webgl2')
  context?.getExtension('WEBGL_lose_context')?.loseContext()
  return Boolean(context)
}

const stars = Array.from({ length: 340 }, (_, i) => (
  <circle key={i} cx={(i * 943.1) % 1500} cy={(i * i * 53.6) % 720}
    r={i % 23 ? .75 : 1.55} opacity={.15 + (i % 7) * .09} />
))

export default function Observatory({ active }) {
  const stage = useRef(null)
  const [visible, setVisible] = useState(false)
  const [enabled, setEnabled] = useState(false)
  const [paused, setPaused] = useState(() => matchMedia('(prefers-reduced-motion: reduce)').matches)
  useEffect(() => {
    const observer = new IntersectionObserver(([entry]) => {
      setVisible(entry.isIntersecting)
      if (active && entry.isIntersecting && !enabled) setEnabled(supportsGlobe())
    })
    observer.observe(stage.current)
    return () => observer.disconnect()
  }, [enabled, active])

  return (
    <>
      <svg className="star-field" aria-hidden="true" viewBox="0 0 1500 720" preserveAspectRatio="xMidYMid slice" fill="#cfe8ff">{stars}</svg>
      <div ref={stage} className="observatory" aria-hidden="true">
        <svg className="orbit-chart" viewBox="0 0 800 660" stroke="currentColor" fill="none">
          <circle cx="400" cy="330" r="287" strokeOpacity=".32" />
          <circle cx="400" cy="330" r="303" strokeDasharray="1 9.58" strokeWidth="5" strokeOpacity=".48" />
          <circle cx="400" cy="330" r="327" strokeOpacity=".13" />
          <path d="M400 12v32m0 572v32M80 330h36m568 0h36" strokeOpacity=".75" />
          <ellipse cx="400" cy="330" rx="400" ry="121" transform="rotate(-23 400 330)" stroke="#e4bb86" strokeOpacity=".7" />
          <ellipse cx="400" cy="330" rx="382" ry="160" transform="rotate(39 400 330)" strokeOpacity=".44" strokeDasharray="6 6" />
          <circle cx="242" cy="91" r="4" fill="#e7bd88" stroke="none" />
        </svg>
        <div className="earth-disc" style={{ backgroundImage: 'url(' + earthMap + ')' }}>
          <SceneBoundary>
            <Suspense fallback={null}>
              {enabled && <Globe texture={earthMap} moving={active && visible && !paused} />}
            </Suspense>
          </SceneBoundary>
        </div>
        <svg className="orbit-chart" viewBox="0 0 800 660" fill="none">
          <g transform="rotate(-23 400 330)">
            <path d="M0 330a400 121 0 0 0 800 0" stroke="#f2d6a9" strokeWidth="1.2" opacity=".85" />
            <g transform="translate(736 396)" stroke="#f8dbac">
              <circle r="15" opacity=".5" /><circle r="6" fill="#ffe0aa" />
            </g>
          </g>
          <g transform="rotate(39 400 330)" stroke="currentColor">
            <path d="M18 330a382 160 0 0 0 764 0" strokeDasharray="6 6" opacity=".62" />
            <circle cx="83" cy="419" r="5" fill="#bddff3" />
          </g>
        </svg>
      </div>
      <div className="scene-caption">
        {enabled && <button type="button" onClick={() => setPaused(!paused)} aria-label={paused ? '播放地球自转' : '暂停地球自转'}>
          <svg width="13" height="13" viewBox="0 0 12 12" fill="currentColor" aria-hidden="true">
            <path d={paused ? 'M2 0 12 6 2 12Z' : 'M2 1H5V11H2ZM7 1H10V11H7Z'} />
          </svg>
        </button>}
        <span>轨道示意</span>
        <a href="https://science.nasa.gov/svs/blue-marble-2015/" target="_blank" rel="noreferrer">地球影像 · 美国航天局 ↗</a>
      </div>
    </>
  )
}
