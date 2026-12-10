import { useRef, useState } from 'react'
import { buttonVariants } from '@/components/ui/button'
import { Dialog, DialogContent, DialogDescription, DialogFooter, DialogHeader, DialogTitle } from '@/components/ui/dialog'
import { useI18n } from '@/i18n'
import { docsHref } from '@/lib/docs'

const ACCEPTED_KEY = 'fp-disclaimer-v1'
const LEGACY_ZH_ACCEPTED_KEY = 'fp-disclaimer-zh-v2'

/** Honor either previous acknowledgment now that all languages use the same notice. */
function hasAccepted() {
  try {
    return localStorage.getItem(ACCEPTED_KEY) !== null || localStorage.getItem(LEGACY_ZH_ACCEPTED_KEY) !== null
  } catch { return false }
}

export function DisclaimerDialog() {
  const { t, locale } = useI18n()
  const [acknowledged, setAcknowledged] = useState(hasAccepted)
  const titleRef = useRef<HTMLHeadingElement>(null)
  function accept() {
    setAcknowledged(true)
    try {
      localStorage.setItem(ACCEPTED_KEY, String(Date.now()))
    } catch { /* storage unavailable: acknowledgment lasts for this page */ }
  }
  return (
    <Dialog open={!acknowledged} onOpenChange={(next, details) => { if (!next) details.cancel() }} disablePointerDismissal>
      <DialogContent showCloseButton={false} initialFocus={titleRef} className="flex max-h-[calc(100dvh-2rem)] flex-col sm:max-w-md">
        <DialogHeader className="shrink-0">
          <DialogTitle ref={titleRef} tabIndex={-1}>{t('disclaimer.title')}</DialogTitle>
          <DialogDescription>{t('disclaimer.intro')}</DialogDescription>
        </DialogHeader>
        <div className="-m-1 min-h-0 overflow-y-auto overscroll-contain p-1 text-body">
          <ul className="flex list-disc flex-col gap-2 pl-5">
            <li>{t('disclaimer.reference')}</li>
            <li>{t('disclaimer.providers')}</li>
            <li>{t('disclaimer.liability')}</li>
          </ul>
        </div>
        <DialogFooter className="shrink-0 flex-col sm:items-center">
          <a className={buttonVariants({ variant: 'outline', className: 'min-h-11' })} href={docsHref(locale, 'disclaimer')} target="_blank" rel="noopener noreferrer">
            {t('disclaimer.full')}
          </a>
          <label className="flex min-h-11 cursor-pointer items-center gap-2 rounded-lg px-2 py-2 text-body font-medium hover:bg-muted">
            <input type="checkbox" className="size-4 shrink-0 accent-primary" onChange={event => { if (event.currentTarget.checked) accept() }} />
            <span>{t('disclaimer.accept')}</span>
          </label>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  )
}
