import { useGoogleLogin } from '@react-oauth/google'

const GoogleIcon = () => (
  <svg width="20" height="20" viewBox="0 0 48 48" aria-hidden="true">
    <path fill="#FFC107" d="M43.6 20.1H42V20H24v8h11.3C33.7 32.7 29.3 36 24 36c-6.6 0-12-5.4-12-12s5.4-12 12-12c3.1 0 5.8 1.1 7.9 3l5.7-5.7C34.1 6.6 29.3 4 24 4 12.9 4 4 12.9 4 24s8.9 20 20 20 20-8.9 20-20c0-1.3-.1-2.6-.4-3.9z"/>
    <path fill="#FF3D00" d="m6.3 14.7 6.6 4.8C14.5 16.1 18.9 13 24 13c3.1 0 5.8 1.1 7.9 3l5.7-5.7C34.1 6.6 29.3 4 24 4 16.3 4 9.7 8.4 6.3 14.7z"/>
    <path fill="#4CAF50" d="M24 44c5.2 0 9.9-2 13.4-5.2l-6.2-5.2C29.4 35.5 26.8 36.5 24 36.5c-5.2 0-9.7-3.5-11.3-8.2l-6.5 5C9.5 39.6 16.2 44 24 44z"/>
    <path fill="#1976D2" d="M43.6 20.1H42V20H24v8h11.3c-.8 2.2-2.2 4.1-4 5.4l6.2 5.2C41.4 35 44 29.9 44 24c0-1.3-.1-2.6-.4-3.9z"/>
  </svg>
)

const BTN_CLASS =
  'w-full flex items-center justify-center gap-3 border border-gray-300 rounded-full py-3 text-sm font-medium text-gray-700 hover:bg-gray-50 transition mb-5 cursor-pointer disabled:opacity-50 disabled:cursor-not-allowed'

// Inner component — uses the hook, MUST be inside <GoogleOAuthProvider>
function GoogleAuthButtonInner({ label, onSuccess, onError, disabled }) {
  const login = useGoogleLogin({ onSuccess, onError })
  return (
    <button type="button" onClick={() => login()} disabled={disabled} className={BTN_CLASS}>
      <GoogleIcon />
      {label}
    </button>
  )
}

// Placeholder — rendered when no VITE_GOOGLE_CLIENT_ID is set (no provider in tree)
function GoogleAuthButtonPlaceholder({ label }) {
  return (
    <button
      type="button"
      disabled
      title="Add VITE_GOOGLE_CLIENT_ID to .env to enable Google sign-in"
      className={BTN_CLASS}
    >
      <GoogleIcon />
      {label}
    </button>
  )
}

// Public export — auto-selects which to render
const hasClientId = !!import.meta.env.VITE_GOOGLE_CLIENT_ID

export default function GoogleAuthButton(props) {
  if (!hasClientId) return <GoogleAuthButtonPlaceholder label={props.label} />
  return <GoogleAuthButtonInner {...props} />
}
