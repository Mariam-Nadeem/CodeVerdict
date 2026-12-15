import type { ComponentProps, ReactNode } from 'react'
import { Button } from '../ui/Button'

type AuthSubmitButtonProps = Omit<ComponentProps<typeof Button>, 'type' | 'children'> & {
  children: ReactNode
  loading?: boolean
}

export function AuthSubmitButton({
  children,
  loading = false,
  disabled,
  ...props
}: AuthSubmitButtonProps) {
  return (
    <Button
      {...props}
      aria-busy={loading || undefined}
      className="auth-submit"
      disabled={disabled || loading}
      type="submit"
    >
      {loading ? <span aria-hidden="true" className="auth-spinner" /> : null}
      {loading ? 'Please wait…' : children}
    </Button>
  )
}
