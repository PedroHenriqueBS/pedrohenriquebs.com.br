import { useResumeDownload } from '../../hooks/useResumeDownload'
import { useLanguage } from '../../i18n'
import { Button } from './Button'
import { DownloadIcon } from './icons'
import { Spinner } from './Spinner'

export function ResumeButton() {
  const { t } = useLanguage()
  const { status, download } = useResumeDownload()
  const label = { idle: t.resume.download, generating: t.resume.generating, failed: t.resume.failed }[status]

  return (
    <Button variant="secondary" onClick={download} disabled={status === 'generating'}>
      {status === 'generating' ? <Spinner /> : <DownloadIcon />}
      <span role="status">{label}</span>
    </Button>
  )
}
