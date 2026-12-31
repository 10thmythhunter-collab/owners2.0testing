import { useEffect, useLayoutEffect, useState } from 'react'

export type Route =
  | 'home'
  | 'cost-to-run'
  | 'proforma'
  | 'aira'
  | 'notifications'
  | 'settings'
  | 'sell'
  | 'sell-buyers'
  | 'sell-offers'
  | 'sell-offer'
  | 'sell-counsel'
  | 'sell-deal'
  | 'sell-sold'

/* Where "back" leads when a screen was opened directly from a link. */
const PARENT: Record<Route, Route> = {
  home: 'home',
  'cost-to-run': 'home',
  proforma: 'cost-to-run',
  aira: 'home',
  notifications: 'home',
  settings: 'home',
  sell: 'home',
  'sell-buyers': 'home',
  'sell-offers': 'home',
  'sell-offer': 'sell-offers',
  'sell-counsel': 'sell-offer',
  'sell-deal': 'home',
  'sell-sold': 'home',
}

/* Scroll position of the screens underneath the current one. */
const savedScroll: Partial<Record<Route, number>> = {}

function readRoute(): Route {
  const screen = new URLSearchParams(window.location.search).get('screen')
  return screen && Object.hasOwn(PARENT, screen) ? (screen as Route) : 'home'
}

function urlFor(route: Route) {
  const url = new URL(window.location.href)
  if (route === 'home') url.searchParams.delete('screen')
  else url.searchParams.set('screen', route)
  return url
}

/* The page scrolls in the window on phones and inside the device frame on large screens. */
const getScroller = () => document.querySelector('[data-scroller]')

function getScroll() {
  return Math.max(window.scrollY, getScroller()?.scrollTop ?? 0)
}

function setScroll(top: number) {
  window.scrollTo(0, top)
  getScroller()?.scrollTo(0, top)
}

export const scrollToTop = () => setScroll(0)

/** Current screen, kept in the address so links and the browser's back button work. */
export function useRoute() {
  const [route, setRoute] = useState(readRoute)

  useEffect(() => {
    window.history.scrollRestoration = 'manual'
    const sync = () => setRoute(readRoute())
    window.addEventListener('popstate', sync)
    return () => window.removeEventListener('popstate', sync)
  }, [])

  // A new screen opens at the top; going back returns to where that screen was left.
  useLayoutEffect(() => setScroll(savedScroll[route] ?? 0), [route])

  function open(next: Route) {
    savedScroll[route] = getScroll()
    delete savedScroll[next]
    window.history.pushState({ fromApp: true }, '', urlFor(next))
    setRoute(next)
  }

  function goBack() {
    if (window.history.state?.fromApp) {
      window.history.back()
      return
    }
    // Opened directly from a link, so there is no earlier screen to go back to.
    window.history.replaceState(null, '', urlFor(PARENT[route]))
    setRoute(PARENT[route])
  }

  return { route, open, goBack }
}
