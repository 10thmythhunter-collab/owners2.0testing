import { useEffect, type RefObject } from 'react'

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
    const scrollers = [document.documentElement, document.querySelector<HTMLElement>('[data-scroller]')]

    for (const element of behind) element.toggleAttribute('inert', true)
    for (const scroller of scrollers) scroller?.style.setProperty('overflow', 'hidden')
    dialogRef.current!.focus({ preventScroll: true })

    return () => {
      for (const element of behind) element.toggleAttribute('inert', false)
      for (const scroller of scrollers) scroller?.style.removeProperty('overflow')
      if (opener instanceof HTMLElement) opener.focus({ preventScroll: true })
    }
  }, [overlayRef, dialogRef])
}
