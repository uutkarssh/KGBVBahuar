/**
 * Blocks every way of zooming the page so the PWA feels native:
 * pinch gestures (Safari gesture* events + any multi-touch), ctrl+wheel
 * and ctrl/cmd +/- keyboard zoom on desktop. Normal scrolling and taps
 * are untouched.
 */
export function installZoomGuard(): void {
  if (typeof document === 'undefined') return

  const stop = (e: Event) => e.preventDefault()

  // Safari proprietary pinch-gesture events
  for (const ev of ['gesturestart', 'gesturechange', 'gestureend'] as const) {
    document.addEventListener(ev, stop, { passive: false })
  }

  // pinch = touchmove with two or more fingers (single-finger scroll must keep working)
  document.addEventListener(
    'touchmove',
    (e) => {
      if (e.touches.length > 1) e.preventDefault()
    },
    { passive: false },
  )

  // desktop: ctrl + wheel zoom
  document.addEventListener(
    'wheel',
    (e) => {
      if (e.ctrlKey) e.preventDefault()
    },
    { passive: false },
  )

  // desktop: ctrl/cmd + plus / minus / zero
  document.addEventListener('keydown', (e) => {
    if ((e.ctrlKey || e.metaKey) && ['+', '=', '-', '_', '0'].includes(e.key)) e.preventDefault()
  })
}
