import { useEffect, useLayoutEffect, useState } from 'react'
import missions from '../data/halls.json'
import grandHalls from '../data/grandHalls.json'

function readRoute() {
  const [page, id, chapter] = location.hash.replace(/^#\/?/, '').split('/')
  const hall = page === 'grand-hall' && grandHalls.find(item => item.id === id)
  const mission = page === 'hall' && missions.find(item => item.id === id)
  const section = hall ? chapter : mission && chapter ? 'mission-process' : page === 'timeline' || page === 'halls' ? page : null
  return { hall, mission, section, chapter, tour: page === 'tour' ? id || '1' : null, expanded: page === 'timeline' && id === 'all', ...history.state }
}

// Keep the route in the URL and the reading position in this tab's history entry.
export function visit(hash, origin) {
  history.replaceState({ ...history.state, scroll: window.scrollY }, '')
  if (location.hash !== hash) history.pushState({ origin }, '', hash || location.pathname + location.search)
  else history.replaceState({ origin: history.state?.origin }, '')
  window.dispatchEvent(new Event('museum:navigate'))
}

export function replaceRoute(hash, keepPosition = false) {
  history.replaceState({ origin: history.state?.origin }, '', hash)
  window.dispatchEvent(new CustomEvent('museum:navigate', { detail: keepPosition ? 'tab' : '' }))
}

export function followLink(event, origin) {
  if (event.button || event.ctrlKey || event.metaKey || event.altKey || event.shiftKey) return
  event.preventDefault()
  visit(event.currentTarget.getAttribute('href'), origin)
}

export function useMuseumRoute() {
  const [route, setRoute] = useState(readRoute)
  useEffect(() => {
    const sync = event => setRoute({ ...readRoute(), keepPosition: event.detail === 'tab' })
    const events = ['popstate', 'hashchange', 'museum:navigate']
    const restore = history.scrollRestoration
    history.scrollRestoration = 'manual'
    events.forEach(name => window.addEventListener(name, sync))
    return () => {
      events.forEach(name => window.removeEventListener(name, sync))
      history.scrollRestoration = restore
    }
  }, [])
  return route
}

// Mount inside Suspense so a shared chapter link also works on a cold load.
export function RoutePosition({ route }) {
  useLayoutEffect(() => {
    if (route.keepPosition) return
    const { hall, mission, section, scroll } = route
    const title = '中国航天发展史数字博物馆'
    document.title = hall || mission ? (hall || mission).name + ' · ' + title : title
    if (route.tour) {
      document.title = '八站导览 · ' + title
      return
    }
    const target = section && document.getElementById(section)
    if (scroll != null) {
      window.scrollTo({ top: scroll, behavior: 'instant' })
    } else if (target) {
      target.scrollIntoView({ behavior: 'instant' })
    } else {
      window.scrollTo({ top: 0, behavior: 'instant' })
    }
    const focus = target || document.querySelector('h1')
    if (focus && scroll == null) {
      focus.tabIndex = -1
      focus.focus({ preventScroll: true })
    }
  }, [route])
  return null
}
