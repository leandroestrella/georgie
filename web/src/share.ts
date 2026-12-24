/**
 * Sharing the real library with someone who has no login.
 *
 * A share link is the site's normal address with `?library=real` on it. It
 * shows the real library, read-only, where a visitor would otherwise get the
 * demo. It isn't a lock: the public catalog can be read by anyone, and the link
 * is the same for everyone. The browser tab remembers it, so that moving
 * around the app or reloading keeps the real library.
 */
const PARAM = 'library'
const VALUE = 'real'
const KEY = 'georgie.library'

/** Whether a query string carries the share marker. */
export function hasShareMarker(search: string): boolean {
  return new URLSearchParams(search).get(PARAM) === VALUE
}

/** The query string with the share marker added, everything else kept. */
export function withShareMarker(search: string): string {
  const params = new URLSearchParams(search)
  params.set(PARAM, VALUE)
  return `?${params}`
}

/** The link to send someone: the library, or one page of it (`/book/ORW-198-1950`). */
export function shareLink(path = '/'): string {
  return `${window.location.origin}${path}${withShareMarker('')}`
}

function openedFromShareLink(): boolean {
  if (typeof window === 'undefined') return false
  const marked = hasShareMarker(window.location.search)
  try {
    if (marked) window.sessionStorage.setItem(KEY, VALUE)
    return marked || window.sessionStorage.getItem(KEY) === VALUE
  } catch {
    return marked // storage blocked: the marker in the address still works
  }
}

/** Whether this tab was opened from a share link. Settled once, when the page loads. */
export const openedShared = openedFromShareLink()
