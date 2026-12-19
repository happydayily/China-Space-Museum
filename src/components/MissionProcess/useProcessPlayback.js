import { useEffect, useRef, useState } from 'react'

export default function useProcessPlayback(length, resetKey = '') {
  const [step, setStep] = useState({ key: resetKey, index: 0 })
  const [playing, setPlaying] = useState(() => !matchMedia('(prefers-reduced-motion: reduce)').matches)
  const [visible, setVisible] = useState(false)
  const container = useRef(null)

  // A shorter mission must have a valid stage on the very first render.
  const activeIndex = step.key === resetKey ? step.index : 0
  if (step.key !== resetKey) setStep({ key: resetKey, index: 0 })

  useEffect(() => {
    const observer = new IntersectionObserver(([entry]) => setVisible(entry.isIntersecting))
    observer.observe(container.current.querySelector('[data-stage-visual]'))
    return () => observer.disconnect()
  }, [])

  useEffect(() => {
    if (!playing || !visible || length < 2) return
    const timer = window.setInterval(() => {
      if (!document.hidden && !document.querySelector('dialog[open]')) setStep(current => ({ key: resetKey, index: (current.index + 1) % length }))
    }, 4200)
    return () => window.clearInterval(timer)
  }, [length, resetKey, playing, visible])

  function select(index) {
    setPlaying(false)
    // Enable the visitor to see the diagram even when choosing a step far below it.
    const graphic = container.current.querySelector('[data-stage-visual]')
    const controls = container.current.querySelector('.stage-controls')
    const box = graphic.getBoundingClientRect()
    if (box.top < 0 || box.bottom > innerHeight) {
      controls.scrollIntoView({ behavior: 'instant', block: 'start' })
    }
    setStep({ key: resetKey, index: (index + length) % length })
  }

  return { activeIndex, length, select, playing, toggle: () => setPlaying(value => !value), container }
}
