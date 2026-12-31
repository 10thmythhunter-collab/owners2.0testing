import { useEffect, type RefObject } from 'react'

/** Opened from the Home Screen of a phone. */
const isInstalledApp = () =>
  window.matchMedia('(display-mode: standalone), (display-mode: fullscreen)').matches

/** Stops a swipe that has nothing to scroll inside the overlay, so it can't move the page behind. */
function keepPageStill(event: TouchEvent) {
  const overlay = event.currentTarget as HTMLElement
  let element = event.target as Element | null
  while (element && overlay.contains(element)) {
    const canScroll = /auto|scroll/.test(getComputedStyle(element).overflowY)
    if (canScroll && element.scrollHeight > element.clientHeight) return
    element = element.parentElement
  }
  if (event.cancelable) event.preventDefault()
}

/** While the overlay is open, the page behind it can't be scrolled, tapped or reached with the
    keyboard. The overlay has to be a direct child of the page, next to its content. */
export function useDialog(
  overlayRef: RefObject<HTMLElement | null>,
  dialogRef: RefObject<HTMLElement | null>,
) {
  useEffect(() => {
    const overlay = overlayRef.current!
    const opener = document.activeElement
    const behind = [...overlay.parentElement!.children].filter((element) => element !== overlay)
    // In an installed app iOS makes the screen shorter while the document can't scroll, and leaves
    // a strip under the sheet. There only the swipes are stopped.
    const scrollers = [
      isInstalledApp() ? null : document.documentElement,
      document.querySelector<HTMLElement>('[data-scroller]'),
    ]

    for (const element of behind) element.toggleAttribute('inert', true)
    for (const scroller of scrollers) scroller?.style.setProperty('overflow', 'hidden')
    overlay.addEventListener('touchmove', keepPageStill, { passive: false })
    dialogRef.current!.focus({ preventScroll: true })

    return () => {
      overlay.removeEventListener('touchmove', keepPageStill)
      for (const element of behind) element.toggleAttribute('inert', false)
      for (const scroller of scrollers) scroller?.style.removeProperty('overflow')
      if (opener instanceof HTMLElement) opener.focus({ preventScroll: true })
    }
  }, [overlayRef, dialogRef])
}
