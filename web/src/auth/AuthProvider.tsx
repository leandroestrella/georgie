import type { ReactNode } from 'react'
import { AuthProvider as SessionProvider, useAuth as useSession } from '@lndrstrll/pomuku-auth'
import { DEMO_OWNER } from '@/api/demo'
import { auth, viewFor, type View } from '@/backend'
import { config } from '@/config'

/**
 * Sign-in for the SPA. Google vouches for a person once; the backend trades
 * Google's ID token for a session, which every later request carries and which
 * is remembered on this device — so the next visit opens signed in at once and
 * re-checks with the backend in the background. Google's own script is not
 * loaded with the page, only when someone asks to sign in.
 *
 * All of that lives in pomuku's auth package; this file only shapes it for
 * Georgie's pages, where "may write" has always been called `isAdmin` and the
 * person's name on the `Users` tab their `owner` label. It also says which
 * library they are looking at (`view`): a visitor gets the demo, where they may
 * write too, since nothing of it is saved.
 */

/** The signed-in person as the header shows them. The email never reaches the page. */
export interface AuthUser {
  name: string
  picture: string
}

type AuthStatus = 'loading' | 'anonymous' | 'signed-in'

export interface AuthContextValue {
  status: AuthStatus
  user: AuthUser | null
  /** Which library this person is looking at, and whether they may see it at all. */
  view: View
  /** True when they may write: they are on the `Users` tab, or trying the demo. */
  isAdmin: boolean
  /** Their owner label on the `Users` tab (e.g. `leandro`), or the sample person's in the demo; '' otherwise. */
  owner: string
  /** Whether sign-in can work here: a Google client ID is set, or the app runs with no backend. */
  configured: boolean
  /** Whether Google's sign-in library has loaded and initialized. */
  googleReady: boolean
  /** Whether Google's sign-in library is being loaded after a "sign in" click. */
  googleLoading: boolean
  error: string | null
  /** Loads Google sign-in on demand (never on page load). */
  startSignIn: () => void
  signOut: () => void
  /** Renders the official Google button into the given element. */
  renderButton: (el: HTMLElement | null) => void
}

export function AuthProvider({ children }: { children: ReactNode }) {
  return (
    <SessionProvider auth={auth} googleClientId={config.googleClientId}>
      {children}
    </SessionProvider>
  )
}

/** Access the auth state. Must be used within an {@link AuthProvider}. */
export function useAuth(): AuthContextValue {
  const session = useSession()
  const view = viewFor(session)
  return {
    view,
    status: session.status,
    user: session.status === 'signed-in' ? { name: session.name, picture: session.picture } : null,
    isAdmin: view === 'account' || view === 'demo',
    owner: view === 'demo' ? DEMO_OWNER : session.authorized ? session.name : '',
    configured: session.configured || session.demo,
    googleReady: session.googleReady,
    googleLoading: session.googleLoading,
    error: session.error,
    startSignIn: session.startSignIn,
    signOut: session.signOut,
    renderButton: session.renderButton,
  }
}
