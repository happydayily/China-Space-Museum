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
    observer.observe(container.current)
    return () => observer.disconnect()
  }, [])

  useEffect(() => {
    if (!playing || !visible || length < 2) return
    const timer = window.setInterval(() => {
      if (!document.hidden) setStep(current => ({ key: resetKey, index: (current.index + 1) % length }))
    }, 4200)
    return () => window.clearInterval(timer)
  }, [length, resetKey, playing, visible])

  function select(index) {
    setPlaying(false)
    setStep({ key: resetKey, index: (index + length) % length })
  }

  return { activeIndex, length, select, playing, toggle: () => setPlaying(value => !value), container }
}
