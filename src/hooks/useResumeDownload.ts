import { useCallback, useState } from 'react'
import { useLanguage } from '../i18n'

type ResumeStatus = 'idle' | 'generating' | 'failed'

/** Generates the résumé in the current language. The PDF code only loads on demand. */
export function useResumeDownload(): { status: ResumeStatus; download: () => void } {
  const { lang } = useLanguage()
  const [status, setStatus] = useState<ResumeStatus>('idle')

  const download = useCallback(() => {
    setStatus('generating')
    import('../lib/resume')
      .then(({ downloadResume }) => {
        downloadResume(lang)
        setStatus('idle')
      })
      .catch(() => setStatus('failed'))
  }, [lang])

  return { status, download }
}
