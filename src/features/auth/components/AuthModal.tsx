import { GithubAuthProvider, GoogleAuthProvider } from 'firebase/auth/web-extension'
import { useCallback, useState } from 'react'
import { FaGithub } from 'react-icons/fa'
import { FcGoogle } from 'react-icons/fc'
import { IoHeartCircle } from 'react-icons/io5'
import { Button, Modal } from 'src/components/Elements'
import { BUILD_TARGET, privacyPolicyLink, termsAndConditionsLink } from 'src/config'
import { useAuth } from 'src/features/auth'
import { getBrowserName } from 'src/utils/Environment'
import { checkHostPermissions, requestHostPermissions } from 'src/utils/Permissions'
import { getSafeHttpUrl } from 'src/utils/UrlUtils'
import { useGetOauthLink } from '../api/getOauthLink'

type AuthModalProps = {
  showAuth: boolean
}

const googleAuthProvider = new GoogleAuthProvider()
const githubAuthProvider = new GithubAuthProvider()

type AuthProvider = GoogleAuthProvider | GithubAuthProvider
export const AuthModal = ({ showAuth }: AuthModalProps) => {
  const { closeAuthModal, authError, setAuthError, providerId } = useAuth()
  const [selectedProvider, setSelectedProvider] = useState<AuthProvider>(googleAuthProvider)
  const getOauthLink = useGetOauthLink()

  const requestOauthLink = useCallback(
    async (provider: AuthProvider) => {
      getOauthLink
        .mutateAsync({
          data: {
            provider: provider.providerId,
            state: BUILD_TARGET === 'web' ? window.location.origin : getBrowserName(),
          },
        })
        .then(({ authLink }) => {
          const safeAuthLink = getSafeHttpUrl(authLink)
          if (!safeAuthLink) {
            throw new Error('登入服務回傳了無效的網址')
          }
          const target = BUILD_TARGET === 'web' ? '_self' : '_blank'
          window.open(safeAuthLink, target, target === '_blank' ? 'noopener,noreferrer' : undefined)
        })
        .catch(() => {
          setAuthError({
            message: '沒有成功，請再試一次',
          })
        })
    },
    [getOauthLink, setAuthError]
  )

  const signIn = useCallback(
    async (provider: AuthProvider) => {
      setSelectedProvider(provider)
      setAuthError(null)

      if (BUILD_TARGET === 'web') {
        requestOauthLink(provider)
      } else {
        const permissionCheck = await checkHostPermissions()

        if (!permissionCheck) {
          setAuthError({
            message:
              '要完成登入，需要先開啟登入權限。請按「允許登入」，再同意 Firefox 的權限提示。',
            retry: { label: '允許登入' },
          })
        } else {
          requestOauthLink(provider)
        }
      }
    },
    [requestOauthLink, setAuthError]
  )

  const requestMissingPermission = useCallback(async () => {
    try {
      const permissionRequest = await requestHostPermissions()
      if (!permissionRequest) {
        setAuthError({
          message: '登入權限沒有開啟。請再按一次「允許登入」，並同意 Firefox 的提示。',
          retry: { label: '允許登入' },
        })
        return
      }
      setAuthError(null)
      requestOauthLink(selectedProvider)
    } catch {
      setAuthError({
        message:
          '無法要求登入權限。請打開 Firefox 的附加元件管理員，選擇 ame-yuki-tab，在「權限」允許存取 hackertab.dev，再重新登入。',
        retry: { label: '再試一次' },
      })
    }
  }, [requestOauthLink, selectedProvider, setAuthError])

  return (
    <Modal
      showModal={showAuth}
      onClose={closeAuthModal}
      header={{
        className: 'justify-center text-center',
        title: '登入 ame-yuki-tab',
        icon: <IoHeartCircle className="text-xl" />,
      }}
      className="md:max-w-sm">
      <div>
        <p className="p-5 text-center text-base">建立帳號後可以同步設定與書籤。</p>
        <div className="mb-5 inline-flex w-full flex-col items-center justify-items-center gap-4">
          <Button
            startIcon={<FaGithub className="text-source-icon text-2xl" />}
            isLoading={getOauthLink.isLoading && getOauthLink.data?.['provider'] === 'github.com'}
            onClick={() => {
              signIn(githubAuthProvider)
            }}
            className="relative"
            size="medium">
            {providerId === 'github.com' && (
              <span className="absolute -right-1.5 -top-1.5 rounded-xl bg-accent px-1 text-xs text-white">
                上次使用
              </span>
            )}
            用 GitHub 登入
          </Button>
          <Button
            isLoading={getOauthLink.isLoading && getOauthLink.data?.['provider'] === 'google.com'}
            startIcon={<FcGoogle className="text-2xl" />}
            onClick={() => signIn(googleAuthProvider)}
            className="relative"
            size="medium">
            {providerId === 'google.com' && (
              <span className="absolute -right-1.5 -top-1.5 rounded-xl bg-accent px-1 text-xs text-white">
                上次使用
              </span>
            )}
            用 Google 登入
          </Button>
        </div>
        {authError && (
          <div className="flex flex-col items-center justify-center gap-2 rounded-md border border-red-300 bg-red-500/10 p-2">
            <p className="text-center text-xs text-red-500">{authError.message}</p>
            {authError.retry && (
              <Button onClick={() => requestMissingPermission()} size="small">
                {authError.retry.label}
              </Button>
            )}
          </div>
        )}
        <div className="text-center text-xs">
          <p>
            登入即表示你同意
            <a href={termsAndConditionsLink} target="_blank" rel="noreferrer">
              服務條款
            </a>
            與
            <a href={privacyPolicyLink} target="_blank" rel="noreferrer">
              隱私權政策
            </a>
            。
          </p>
        </div>
      </div>
    </Modal>
  )
}
