import { afterEach, describe, expect, it, vi } from 'vitest'

afterEach(() => {
  vi.unstubAllGlobals()
  vi.resetModules()
})

/** Loads the module as a page opened at `search`, in a tab with this storage. */
async function openAt(search: string, tab = new Map<string, string>()) {
  vi.resetModules()
  vi.stubGlobal('window', {
    location: { search, origin: 'https://library.example' },
    sessionStorage: { getItem: (key: string) => tab.get(key) ?? null, setItem: (key: string, value: string) => void tab.set(key, value) },
  })
  return import('./share')
}

describe('share links', () => {
  it('point at the library or one page of it, and are recognised when opened', async () => {
    const { shareLink, hasShareMarker } = await openAt('')
    expect(shareLink()).toBe('https://library.example/?library=real')
    expect(shareLink('/book/ORW-198-1950')).toBe('https://library.example/book/ORW-198-1950?library=real')
    expect(hasShareMarker(new URL(shareLink()).search)).toBe(true)
    expect(hasShareMarker('?library=demo')).toBe(false)
  })

  it('keep the filters already in the address', async () => {
    const { withShareMarker } = await openAt('')
    expect(withShareMarker('?q=eco&view=table')).toBe('?q=eco&view=table&library=real')
  })

  it('are remembered by the tab, and only by it', async () => {
    const tab = new Map<string, string>()
    expect((await openAt('?library=real', tab)).openedShared).toBe(true)
    expect((await openAt('?zone=x', tab)).openedShared).toBe(true)
    expect((await openAt('')).openedShared).toBe(false)
  })
})
