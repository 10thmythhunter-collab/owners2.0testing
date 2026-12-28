import { useEffect, useLayoutEffect, useState } from 'react'

export type Route = 'home' | 'cost-to-run' | 'aira'

let homeScroll = 0

function readRoute(): Route {
  const screen = new URLSearchParams(window.location.search).get('screen')
  return screen === 'cost-to-run' || screen === 'aira' ? screen : 'home'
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

/** Current screen, kept in the address so links and the browser's back button work. */
export function useRoute() {
  const [route, setRoute] = useState(readRoute)

  useEffect(() => {
    window.history.scrollRestoration = 'manual'
    const sync = () => setRoute(readRoute())
    window.addEventListener('popstate', sync)
    return () => window.removeEventListener('popstate', sync)
  }, [])

  // A new screen opens at the top; home returns to where it was left.
  useLayoutEffect(() => setScroll(route === 'home' ? homeScroll : 0), [route])

  function open(next: Route) {
    homeScroll = getScroll()
    window.history.pushState({ fromApp: true }, '', urlFor(next))
    setRoute(next)
  }

  function goHome() {
    if (window.history.state?.fromApp) {
      window.history.back()
      return
    }
    // Opened directly from a link, so there is no earlier screen to go back to.
    window.history.replaceState(null, '', urlFor('home'))
    setRoute('home')
  }

  return { route, open, goHome }
}
