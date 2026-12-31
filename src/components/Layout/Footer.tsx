import {
  privacyPolicyLink,
  repository,
  termsAndConditionsLink,
  upstreamRepository,
} from 'src/config'
import { trackPageView } from 'src/lib/analytics'
import { getAppVersion } from 'src/utils/Os'

export const Footer = () => {
  const appVersion = getAppVersion()
  const linkClassName =
    'inline-flex cursor-pointer items-center align-middle text-xs text-text-secondary no-underline hover:text-primary-hover'

  return (
    <footer className="mt-6 flex flex-row items-center flex-wrap gap-x-5 gap-y-2">
      <a className={linkClassName} href={repository} target="_blank" rel="noreferrer">
        原始碼
      </a>
      <a
        className={linkClassName}
        href={upstreamRepository}
        target="_blank"
        onClick={() => trackPageView('Source Code')}
        rel="noreferrer">
        改作自 medyo 的 Hackertab
      </a>
      <a
        className={linkClassName}
        href={termsAndConditionsLink}
        onClick={() => trackPageView('Terms And Conditions')}>
        服務條款
      </a>
      <a
        className={linkClassName}
        href={privacyPolicyLink}
        onClick={() => trackPageView('Privacy Policy')}>
        隱私權政策
      </a>
      {appVersion && (
        <a
          className={linkClassName}
          href={upstreamRepository}
          target="_blank"
          rel="noreferrer"
          onClick={() => trackPageView('Source Code')}>
          v{appVersion}
        </a>
      )}
    </footer>
  )
}
