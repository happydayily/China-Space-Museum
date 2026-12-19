import { useEffect, useState } from 'react'
import { followLink } from '../../utils/navigation'

export default function StoryTour({ items, hallId }) {
  const [activeId, setActiveId] = useState(items[0].id)
  const hallPath = '#grand-hall/' + hallId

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
        <a key={item.id} href={hallPath + '/' + item.id} onClick={e => followLink(e)}
          className={activeId === item.id ? 'is-active' : ''} aria-current={activeId === item.id ? 'location' : undefined}>
          {item.label}
        </a>
      ))}
    </nav>
  )
}
