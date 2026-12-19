import { useEffect, useState } from 'react'
import { followLink, replaceRoute } from '../../utils/navigation'

export default function StoryTour({ items, hallId }) {
  const [activeId, setActiveId] = useState(items[0].id)
  const hallPath = '#grand-hall/' + hallId

  function openChapter(event) {
    // Keep the tour or timeline one Back action away while exploring this hall.
    if (!history.state?.origin) return followLink(event)
    if (event.button || event.ctrlKey || event.metaKey || event.altKey || event.shiftKey) return
    event.preventDefault()
    replaceRoute(event.currentTarget.getAttribute('href'))
  }

  useEffect(() => {
    const sections = items.map(item => document.getElementById(item.id))
    function syncChapter() {
      const atEnd = window.scrollY + innerHeight >= document.documentElement.scrollHeight - 2
      const current = sections.filter(section => section.getBoundingClientRect().top <= Math.max(84, innerHeight * .22)).pop()
      setActiveId(atEnd ? items.at(-1).id : current?.id || items[0].id)
    }
    syncChapter()
    window.addEventListener('scroll', syncChapter, { passive: true })
    window.addEventListener('resize', syncChapter)
    return () => {
      window.removeEventListener('scroll', syncChapter)
      window.removeEventListener('resize', syncChapter)
    }
  }, [items])

  return (
    <nav className="story-tour" aria-label="本厅导览">
      <span>本厅导览</span>
      {items.map(item => (
        <a key={item.id} href={hallPath + '/' + item.id} onClick={openChapter}
          className={activeId === item.id ? 'is-active' : ''} aria-current={activeId === item.id ? 'location' : undefined}>
          {item.label}
        </a>
      ))}
    </nav>
  )
}
