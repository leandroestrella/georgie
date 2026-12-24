/**
 * The SPA's wiring to its backend: who is signed in, and the library everything
 * in `api/client.ts` and `auth/` goes through.
 *
 * There are two libraries, and which one answers is decided per call from who
 * is looking (`viewFor`):
 *  - the **real** one (the Worker in ../server, when `VITE_API_URL` is set), for
 *    people who are signed in, and read-only for someone who opened a share
 *    link (`share.ts`). Its client keeps what it reads on the device, so a page
 *    opens on the last copy at once.
 *  - the **demo**, a backend that lives in the page (`api/demo.ts`), for every
 *    other visitor, and for everything when no backend is configured. Nothing
 *    of it is kept.
 */
import { createAuth } from '@lndrstrll/pomuku-auth'
import { createClient, type Client } from '@lndrstrll/pomuku-data'
import { isLanguage } from '@lndrstrll/pomuku-i18n'
import type { Book as BookRow } from '../../server/src/schema'
import { DEMO_OWNER, demoBackend } from '@/api/demo'
import { config, hasBackend } from '@/config'
import { i18n } from '@/i18n'
import { openedShared } from '@/share'

function libraryOver(client: Client) {
  return {
    client,
    /**
     * Every book, archived ones included: only for people who may write, and
     * kept on the device only while they are signed in. A shared view reads the
     * public catalog instead (`GET /catalog`).
     */
    books: client.table<BookRow>('books', { scope: 'account' }),
  }
}

const real = hasBackend ? libraryOver(createClient({ baseUrl: config.apiUrl, app: 'georgie' })) : null

/** A demo starting from the clean sample. It keeps nothing: every read asks the in-page backend, which is instant. */
function freshDemo() {
  return libraryOver(createClient({ baseUrl: 'https://demo.invalid', app: 'georgie-demo', fetch: demoBackend(), storage: null, cacheMs: 0 }))
}
let demo = freshDemo()

export const auth = createAuth({
  client: (real ?? demo).client,
  app: 'georgie',
  // With no backend there is nobody to sign in as: the app runs as a sample person.
  demo: hasBackend ? undefined : { name: DEMO_OWNER, role: 'member' },
  // The language saved on the account, unless a link asked for one with `?lng=`.
  onLanguage: (language) => {
    if (isLanguage(language) && !new URLSearchParams(window.location.search).has('lng')) void i18n.changeLanguage(language)
  },
})

/**
 * What the person looking gets:
 *  - `loading`: still finding out who they are; show neither library yet
 *  - `account`: signed in and on the `Users` tab — the real library, editable
 *  - `shared`: opened from a share link — the real library, read-only
 *  - `denied`: signed in with Google, but not on the `Users` tab
 *  - `demo`: any other visitor — the sample library, editable, nothing saved
 */
export type View = 'loading' | 'account' | 'shared' | 'denied' | 'demo'

/** The view for a sign-in state. */
export function viewFor(state: { status: 'loading' | 'anonymous' | 'signed-in'; authorized: boolean }, shared = openedShared): View {
  if (state.status === 'loading') return 'loading'
  if (state.status === 'signed-in' && state.authorized) return 'account'
  if (shared) return 'shared'
  return state.status === 'signed-in' ? 'denied' : 'demo'
}

/** The library to ask right now. */
export function library() {
  return !real || viewFor(auth.getState()) === 'demo' ? demo : real
}

/** Starts the demo over from the clean sample. */
export function resetDemo(): void {
  demo = freshDemo()
}

// Signing out returns to a clean demo, not to what was tried before signing in.
let wasSignedIn = false
auth.subscribe(() => {
  const signedIn = auth.getState().status === 'signed-in'
  if (wasSignedIn && !signedIn) resetDemo()
  wasSignedIn = signedIn
})

/**
 * Tells the real backend someone opened the app, so it takes a look at the
 * spreadsheet if its last look is a few minutes old. Once per page; never fails.
 */
export function visit(): void {
  real?.client.visit()
}
