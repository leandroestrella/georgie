import { useEffect, useState } from 'react'
import { useTranslation } from 'react-i18next'
import { CheckIcon, LinkIcon } from 'lucide-react'
import { Button } from '@lndrstrll/pomuku-ui'
import { useAuth } from '@/auth/AuthProvider'
import { shareLink } from '@/share'

/**
 * Copies a link that opens the real library, read-only, for someone with no
 * login (see `share.ts`): the whole library, or one page of it with `path`.
 * Only for signed-in people — in the demo there is nothing real to share.
 */
export function CopyShareLink({ path }: { path?: string }) {
  const { t } = useTranslation()
  const { view } = useAuth()
  const [state, setState] = useState<'idle' | 'copied' | 'failed'>('idle')

  // "Copied" goes back to the button's own label after a moment.
  useEffect(() => {
    if (state !== 'copied') return
    const timer = setTimeout(() => setState('idle'), 2000)
    return () => clearTimeout(timer)
  }, [state])

  if (view !== 'account') return null

  const link = shareLink(path)
  const copy = async () => {
    try {
      await navigator.clipboard.writeText(link)
      setState('copied')
    } catch {
      setState('failed')
    }
  }

  return (
    <div className="flex flex-col items-end gap-1">
      <Button type="button" size="sm" variant="outline" className="gap-1" onClick={() => void copy()}>
        {state === 'copied' ? <CheckIcon className="size-3.5" /> : <LinkIcon className="size-3.5" />}
        <span aria-live="polite">{t(state === 'copied' ? 'share.copied' : 'share.copy')}</span>
      </Button>
      {/* The browser refused the clipboard: show the link, to copy by hand. */}
      {state === 'failed' && <span className="text-muted-foreground text-xs break-all select-all">{link}</span>}
    </div>
  )
}
