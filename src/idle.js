const IDLE_MS = 10 * 60_000
const SIGNS = ['pointerdown', 'pointermove', 'keydown', 'scroll', 'touchstart']

/**
 * Calls start() while a person uses the page, and stop() when the tab is hidden
 * or nobody has touched it for 10 minutes. Returns a function that ends it.
 */
export function whileInUse(start, stop, page = document, idleMs = IDLE_MS) {
  let active = false
  let timer
  const rest = () => {
    clearTimeout(timer)
    if (active) stop()
    active = false
  }
  const use = () => {
    if (page.hidden) return rest()
    clearTimeout(timer)
    timer = setTimeout(rest, idleMs)
    if (!active) start()
    active = true
  }
  const options = { passive: true, capture: true }
  for (const sign of SIGNS) page.addEventListener(sign, use, options)
  page.addEventListener('visibilitychange', use)
  use()
  return () => {
    for (const sign of SIGNS) page.removeEventListener(sign, use, options)
    page.removeEventListener('visibilitychange', use)
    rest()
  }
}
